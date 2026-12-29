import heroVenueImg from "@/assets/hero-venue.jpg";
import hallInteriorImg from "@/assets/hall-interior.jpg";
import conferenceHallImg from "@/assets/conference-hall.jpg";
import eventAgricultureImg from "@/assets/event-agriculture.jpg";

export const BUILDER_ASSETS = {
  heroVenue: heroVenueImg,
  hallInterior: hallInteriorImg,
  conferenceHall: conferenceHallImg,
  eventAgriculture: eventAgricultureImg,
};

export type VisualBlockType =
  | "hero"
  | "heading"
  | "richText"
  | "featuresGrid"
  | "ctaBanner"
  | "faqAccordion"
  | "statsCounter"
  | "image"
  | "gallery"
  | "contactCard"
  | "spacerDivider"
  // Elementor Pro & popular addon widgets
  | "testimonialSlider"
  | "pricingTable"
  | "countdownTimer"
  | "tabsShowcase"
  | "logoCarousel"
  | "teamGrid"
  | "beforeAfter"
  | "videoEmbed"
  | "timeline"
  | "mapEmbed";

export type VisualAnimation = "none" | "fade-in" | "slide-up" | "zoom-in";

export interface VisualBlockStyle {
  label?: string;
  anchorId?: string;
  bgTheme?: "transparent" | "white" | "surface" | "primary" | "dark" | "gradient";
  paddingY?: "py-4" | "py-8" | "py-14" | "py-20" | "py-28";
  containerWidth?: "max-w-3xl" | "max-w-5xl" | "max-w-7xl" | "w-full";
  borderRadius?: "rounded-none" | "rounded-lg" | "rounded-2xl" | "rounded-3xl";
  cardShadow?: "shadow-none" | "shadow-sm" | "shadow-md" | "shadow-xl" | "shadow-2xl";
  textAlign?: "text-left" | "text-center" | "text-right";
  animation?: VisualAnimation;
  hideDesktop?: boolean;
  hideTablet?: boolean;
  hideMobile?: boolean;
  customClasses?: string;
}

export interface BaseVisualBlock {
  id: string;
  type: VisualBlockType;
  style: VisualBlockStyle;
}

export interface HeroVisualBlock extends BaseVisualBlock {
  type: "hero";
  badge?: string;
  title: string;
  subtitle?: string;
  imageUrl?: string;
  primaryButtonText?: string;
  primaryButtonUrl?: string;
  secondaryButtonText?: string;
  secondaryButtonUrl?: string;
  overlayOpacity?: number;
}

export interface HeadingVisualBlock extends BaseVisualBlock {
  type: "heading";
  level: "h1" | "h2" | "h3" | "h4";
  eyebrow?: string;
  title: string;
  subtitle?: string;
  showDivider?: boolean;
}

export interface RichTextVisualBlock extends BaseVisualBlock {
  type: "richText";
  contentHtml: string;
}

export interface FeatureItem {
  id: string;
  iconName: string;
  title: string;
  description: string;
  linkText?: string;
  linkUrl?: string;
}

export interface FeaturesGridVisualBlock extends BaseVisualBlock {
  type: "featuresGrid";
  title?: string;
  subtitle?: string;
  columns: 2 | 3 | 4;
  cardStyle?: "flat" | "elevated" | "bordered";
  items: FeatureItem[];
}

export interface CtaBannerVisualBlock extends BaseVisualBlock {
  type: "ctaBanner";
  badge?: string;
  title: string;
  description: string;
  buttonText: string;
  buttonUrl: string;
  secondaryButtonText?: string;
  secondaryButtonUrl?: string;
  bgImageUrl?: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface FaqAccordionVisualBlock extends BaseVisualBlock {
  type: "faqAccordion";
  title?: string;
  subtitle?: string;
  items: FaqItem[];
}

export interface StatItem {
  id: string;
  value: string;
  label: string;
  suffix?: string;
}

export interface StatsCounterVisualBlock extends BaseVisualBlock {
  type: "statsCounter";
  items: StatItem[];
}

export interface ImageVisualBlock extends BaseVisualBlock {
  type: "image";
  imageUrl: string;
  altText?: string;
  caption?: string;
  aspectRatio?: "auto" | "16/9" | "4/3" | "1/1" | "21/9";
  lightboxEnabled?: boolean;
}

export interface GalleryVisualBlock extends BaseVisualBlock {
  type: "gallery";
  title?: string;
  columns: 2 | 3 | 4;
  images: Array<{
    id: string;
    url: string;
    caption?: string;
  }>;
}

export interface ContactCardVisualBlock extends BaseVisualBlock {
  type: "contactCard";
  title: string;
  phone?: string;
  email?: string;
  address?: string;
  workingHours?: string;
  showMapButton?: boolean;
}

export interface SpacerDividerVisualBlock extends BaseVisualBlock {
  type: "spacerDivider";
  height: "h-6" | "h-12" | "h-20" | "h-32";
  showLine?: boolean;
}

// ---------- Elementor Pro & Popular Addon Block Types ----------

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  company?: string;
  avatarUrl?: string;
  rating: number; // 1-5
}

export interface TestimonialSliderVisualBlock extends BaseVisualBlock {
  type: "testimonialSlider";
  title?: string;
  subtitle?: string;
  items: TestimonialItem[];
}

export interface PricingTier {
  id: string;
  name: string;
  price: string;
  period: string;
  description?: string;
  badge?: string;
  highlighted?: boolean;
  features: string[];
  buttonText: string;
  buttonUrl: string;
}

export interface PricingTableVisualBlock extends BaseVisualBlock {
  type: "pricingTable";
  title?: string;
  subtitle?: string;
  columns: 2 | 3;
  tiers: PricingTier[];
}

export interface CountdownTimerVisualBlock extends BaseVisualBlock {
  type: "countdownTimer";
  eyebrow?: string;
  title: string;
  subtitle?: string;
  targetDate: string; // ISO date string YYYY-MM-DDTHH:mm
  expiredText?: string;
  buttonText?: string;
  buttonUrl?: string;
}

export interface TabItem {
  id: string;
  label: string;
  title: string;
  description: string;
  bullets?: string[];
  imageUrl?: string;
  buttonText?: string;
  buttonUrl?: string;
}

export interface TabsShowcaseVisualBlock extends BaseVisualBlock {
  type: "tabsShowcase";
  title?: string;
  subtitle?: string;
  tabs: TabItem[];
}

export interface LogoItem {
  id: string;
  name: string;
  imageUrl?: string;
  linkUrl?: string;
}

export interface LogoCarouselVisualBlock extends BaseVisualBlock {
  type: "logoCarousel";
  title?: string;
  subtitle?: string;
  grayscale?: boolean;
  items: LogoItem[];
}

export interface TeamMemberItem {
  id: string;
  name: string;
  role: string;
  bio?: string;
  photoUrl?: string;
  email?: string;
  phone?: string;
}

export interface TeamGridVisualBlock extends BaseVisualBlock {
  type: "teamGrid";
  title?: string;
  subtitle?: string;
  columns: 2 | 3 | 4;
  members: TeamMemberItem[];
}

export interface BeforeAfterVisualBlock extends BaseVisualBlock {
  type: "beforeAfter";
  title?: string;
  subtitle?: string;
  beforeLabel: string;
  afterLabel: string;
  beforeImageUrl: string;
  afterImageUrl: string;
}

export interface VideoEmbedVisualBlock extends BaseVisualBlock {
  type: "videoEmbed";
  title?: string;
  subtitle?: string;
  videoUrl: string;
  aspectRatio?: "16/9" | "4/3" | "21/9";
  caption?: string;
}

export interface TimelineItem {
  id: string;
  timeOrDate: string;
  title: string;
  description: string;
  badge?: string;
}

export interface TimelineVisualBlock extends BaseVisualBlock {
  type: "timeline";
  title?: string;
  subtitle?: string;
  items: TimelineItem[];
}

export interface MapEmbedVisualBlock extends BaseVisualBlock {
  type: "mapEmbed";
  title?: string;
  subtitle?: string;
  query: string;
  height: "h-72" | "h-96" | "h-[480px]";
  showAddressCard?: boolean;
  address?: string;
}

export type AnyVisualBlock =
  | HeroVisualBlock
  | HeadingVisualBlock
  | RichTextVisualBlock
  | FeaturesGridVisualBlock
  | CtaBannerVisualBlock
  | FaqAccordionVisualBlock
  | StatsCounterVisualBlock
  | ImageVisualBlock
  | GalleryVisualBlock
  | ContactCardVisualBlock
  | SpacerDividerVisualBlock
  | TestimonialSliderVisualBlock
  | PricingTableVisualBlock
  | CountdownTimerVisualBlock
  | TabsShowcaseVisualBlock
  | LogoCarouselVisualBlock
  | TeamGridVisualBlock
  | BeforeAfterVisualBlock
  | VideoEmbedVisualBlock
  | TimelineVisualBlock
  | MapEmbedVisualBlock;

export const VISUAL_BLOCK_LABELS: Record<VisualBlockType, string> = {
  hero: "Hero baner",
  heading: "Naslov sekcije",
  richText: "Tekst (WYSIWYG)",
  featuresGrid: "Mreža pogodnosti",
  ctaBanner: "Poziv na akciju (CTA)",
  faqAccordion: "Česta pitanja (FAQ)",
  statsCounter: "Statistika i brojači",
  image: "Fotografija",
  gallery: "Foto galerija",
  contactCard: "Kontakt kartica",
  spacerDivider: "Razmak i linija",
  testimonialSlider: "Utisci izlagača (Slider)",
  pricingTable: "Cenovnik paketa (Pro)",
  countdownTimer: "Odbrojavanje (Pro)",
  tabsShowcase: "Napredni tabovi (Addon)",
  logoCarousel: "Traka partnera (Addon)",
  teamGrid: "Tim / Govornici (Addon)",
  beforeAfter: "Pre / Posle klizač (Addon)",
  videoEmbed: "Video (YouTube / Vimeo)",
  timeline: "Vremenska linija (Addon)",
  mapEmbed: "Google Mapa",
};

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function createDefaultVisualBlock(type: VisualBlockType): AnyVisualBlock {
  const id = makeId("block");
  const defaultStyle: VisualBlockStyle = {
    label: VISUAL_BLOCK_LABELS[type],
    bgTheme: "transparent",
    paddingY: "py-14",
    containerWidth: "max-w-7xl",
    borderRadius: "rounded-lg",
    cardShadow: "shadow-none",
    textAlign: "text-left",
    animation: "none",
  };

  switch (type) {
    case "hero":
      return {
        id,
        type: "hero",
        style: { ...defaultStyle, bgTheme: "primary", paddingY: "py-20" },
        badge: "Šumadija sajam 2027",
        title: "Kreirajte vašu izložbenu priču",
        subtitle:
          "Najmoderniji sajamski i kongresni prostor u centralnoj Srbiji sa preko 15.000 m² zatvorenog i otvorenog prostora.",
        imageUrl: heroVenueImg,
        primaryButtonText: "Prijavite se za sajam",
        primaryButtonUrl: "/izlagaci/prijava",
        secondaryButtonText: "Pogledajte hale",
        secondaryButtonUrl: "/prostor",
        overlayOpacity: 75,
      };

    case "heading":
      return {
        id,
        type: "heading",
        style: { ...defaultStyle, textAlign: "text-center", paddingY: "py-8" },
        level: "h2",
        eyebrow: "Zašto izabrati nas",
        title: "Vrhunski uslovi za sve učesnike",
        subtitle: "Sve što vam je potrebno za uspešnu prezentaciju na jednom mestu.",
        showDivider: true,
      };

    case "richText":
      return {
        id,
        type: "richText",
        style: { ...defaultStyle, paddingY: "py-8", containerWidth: "max-w-5xl" },
        contentHtml: `<h2>Sajamska i kongresna podrška</h2><p>Šumadija sajam pruža kompletne tehničke, organizacione i logističke usluge za sve vrste manifestacija. Naš stručni tim vam stoji na raspolaganju od ideje do finalne realizacije vašeg štanda.</p><ul><li>Projektovanje i montaža tipskih i ekskluzivnih štandova</li><li>Kompletna elektro, vodovodna i internet infrastruktura</li><li>Marketing i medijska promocija tokom manifestacije</li></ul>`,
      };

    case "featuresGrid":
      return {
        id,
        type: "featuresGrid",
        style: { ...defaultStyle, bgTheme: "surface", paddingY: "py-14" },
        title: "Ključne prednosti",
        subtitle: "Pogodnosti koje izdvajaju Šumadija sajam od ostalih centara.",
        columns: 3,
        cardStyle: "elevated",
        items: [
          {
            id: makeId("feat"),
            iconName: "Building",
            title: "Prostrane hale",
            description: "Moderne izlagačke hale sa kompletnom infrastrukturom i visokim plafonima.",
            linkText: "Pogledaj prostor",
            linkUrl: "/prostor",
          },
          {
            id: makeId("feat"),
            iconName: "Shield",
            title: "24/7 obezbeđenje",
            description: "Fizičko-tehničko obezbeđenje i video nadzor tokom celog trajanja sajma.",
          },
          {
            id: makeId("feat"),
            iconName: "Users",
            title: "Velika posećenost",
            description: "Preko 50.000 poslovnih posetilaca i kupaca na godišnjem nivou.",
          },
        ],
      };

    case "ctaBanner":
      return {
        id,
        type: "ctaBanner",
        style: { ...defaultStyle, bgTheme: "primary", paddingY: "py-14", borderRadius: "rounded-2xl" },
        badge: "Rana prijava u toku",
        title: "Rezervišite svoj izlagački štand na vreme",
        description: "Ostvarite popust do 15% za prijave u pretprodajnom periodu.",
        buttonText: "Pošaljite upit za štand",
        buttonUrl: "/izlagaci/prijava",
        secondaryButtonText: "Kontaktirajte nas",
        secondaryButtonUrl: "/kontakt",
      };

    case "faqAccordion":
      return {
        id,
        type: "faqAccordion",
        style: { ...defaultStyle, paddingY: "py-14" },
        title: "Često postavljana pitanja",
        subtitle: "Pronađite brze odgovore na najvažnija pitanja o zakupu i učešću.",
        items: [
          {
            id: makeId("faq"),
            question: "Koje je radno vreme sajma za posetioce?",
            answer: "Sajam je otvoren svakog dana manifestacije od 10:00 do 19:00 časova.",
          },
          {
            id: makeId("faq"),
            question: "Kako mogu da se prijavim kao izlagač?",
            answer: "Prijavu možete popuniti online putem naše forme ili preuzeti PDF obrazac.",
          },
          {
            id: makeId("faq"),
            question: "Da li je obezbeđen parking za izlagače i posetioce?",
            answer: "Da, Šumadija sajam poseduje veliki uređen parking prostor sa preko 500 mesta.",
          },
        ],
      };

    case "statsCounter":
      return {
        id,
        type: "statsCounter",
        style: { ...defaultStyle, bgTheme: "surface", paddingY: "py-14" },
        items: [
          { id: makeId("stat"), value: "20+", label: "Godina tradicije", suffix: "" },
          { id: makeId("stat"), value: "35", label: "Manifestacija godišnje", suffix: "+" },
          { id: makeId("stat"), value: "15.000", label: "Izložbenog prostora", suffix: " m²" },
          { id: makeId("stat"), value: "50.000", label: "Godišnjih posetilaca", suffix: "+" },
        ],
      };

    case "image":
      return {
        id,
        type: "image",
        style: { ...defaultStyle, paddingY: "py-8", containerWidth: "max-w-5xl" },
        imageUrl: hallInteriorImg,
        altText: "Izlagačka hala Šumadija sajam",
        caption: "Centralna izlagačka hala pripremljena za manifestaciju",
        aspectRatio: "16/9",
        lightboxEnabled: true,
      };

    case "gallery":
      return {
        id,
        type: "gallery",
        style: { ...defaultStyle, paddingY: "py-14" },
        title: "Galerija prostora i događaja",
        columns: 3,
        images: [
          { id: makeId("g"), url: heroVenueImg, caption: "Eksterijer sajma" },
          { id: makeId("g"), url: hallInteriorImg, caption: "Unutrašnjost hale" },
          { id: makeId("g"), url: conferenceHallImg, caption: "Kongresna sala" },
        ],
      };

    case "contactCard":
      return {
        id,
        type: "contactCard",
        style: { ...defaultStyle, bgTheme: "surface", paddingY: "py-14", borderRadius: "rounded-2xl" },
        title: "Kontaktirajte Šumadija sajam",
        phone: "+381 34 503 500",
        email: "info@sumadijasajam.rs",
        address: "Save Kovačevića bb, 34000 Kragujevac",
        workingHours: "Ponedeljak – petak: 08:00 – 16:00",
        showMapButton: true,
      };

    case "spacerDivider":
      return {
        id,
        type: "spacerDivider",
        style: { ...defaultStyle, paddingY: "py-4" },
        height: "h-12",
        showLine: true,
      };

    // ---------- New Elementor Pro & Popular Addon Defaults ----------

    case "testimonialSlider":
      return {
        id,
        type: "testimonialSlider",
        style: { ...defaultStyle, bgTheme: "surface", paddingY: "py-14" },
        title: "Utisci izlagača i partnera",
        subtitle: "Šta kažu kompanije koje redovno učestvuju na našim sajmovima.",
        items: [
          {
            id: makeId("tm"),
            quote:
              "Već šestu godinu zaredom izlažemo u Kragujevcu. Organizacija, logistika i posećenost nadmašuju sva naša očekivanja.",
            author: "Marko Petrović",
            role: "Direktor prodaje",
            company: "AgroTehnika d.o.o.",
            rating: 5,
          },
          {
            id: makeId("tm"),
            quote:
              "Odlična podrška tehničke službe pri montaži štanda i izuzetna vidljivost u lokalnim i nacionalnim medijima.",
            author: "Jelena Nikolić",
            role: "Marketing menadžer",
            company: "Šumadija Tour",
            rating: 5,
          },
          {
            id: makeId("tm"),
            quote:
              "Pravi poslovni ambijent u srcu Srbije. Na poslednjem sajmu ostvarili smo više od 40 direktnih B2B kontakata.",
            author: "Nikola Jovanović",
            role: "Osnivač",
            company: "EkoKomunal Sistemi",
            rating: 5,
          },
        ],
      };

    case "pricingTable":
      return {
        id,
        type: "pricingTable",
        style: { ...defaultStyle, paddingY: "py-14" },
        title: "Paketi za izlagače",
        subtitle: "Okvirne ponude izlagačkog prostora i opremanja štanda.",
        columns: 3,
        tiers: [
          {
            id: makeId("tier"),
            name: "Osnovni prostor",
            price: "1.800",
            period: "RSD / m²",
            description: "Otvoreni plato za sopstvenu montažu i mehanizaciju.",
            highlighted: false,
            features: [
              "Otvoreni izložbeni plato",
              "Pristup za istovar i utovar",
              "Upis u katalog sajma",
              "Osnovno obezbeđenje",
            ],
            buttonText: "Pošalji upit",
            buttonUrl: "/izlagaci/prijava",
          },
          {
            id: makeId("tier"),
            name: "Standardni štand",
            price: "3.500",
            period: "RSD / m²",
            description: "Kompletno opremljen zatvoreni štand spreman za nastup.",
            badge: "Najpopularnije",
            highlighted: true,
            features: [
              "Zatvorena Hala A ili B",
              "Tipska konstrukcija i natpis firme",
              "Sto, stolice i osnovna rasveta",
              "Promo objava na društvenim mrežama",
              "Parking karta za izlagače",
            ],
            buttonText: "Prijavi se odmah",
            buttonUrl: "/izlagaci/prijava",
          },
          {
            id: makeId("tier"),
            name: "Ekskluzivni paket",
            price: "Po dogovoru",
            period: "Custom ponuda",
            description: "Projektovani štand po meri sa punom PR podrškom.",
            highlighted: false,
            features: [
              "Idejno rešenje i 3D vizualizacija",
              "Namenski priključci struje i interneta",
              "AV oprema i LED ekran",
              "Glavna medijska najava i intervju",
            ],
            buttonText: "Kontaktiraj prodaju",
            buttonUrl: "/kontakt",
          },
        ],
      };

    case "countdownTimer":
      return {
        id,
        type: "countdownTimer",
        style: { ...defaultStyle, bgTheme: "primary", paddingY: "py-14", borderRadius: "rounded-2xl" },
        eyebrow: "Odbrojavanje do otvaranja",
        title: "Sajam venčanja 2027 počinje za:",
        subtitle: "Rezervišite svoj izlagački prostor pre popune kapaciteta Hale A.",
        targetDate: "2027-02-05T10:00",
        expiredText: "Manifestacija je počela!",
        buttonText: "Prijavite se kao izlagač",
        buttonUrl: "/izlagaci/prijava",
      };

    case "tabsShowcase":
      return {
        id,
        type: "tabsShowcase",
        style: { ...defaultStyle, bgTheme: "surface", paddingY: "py-14" },
        title: "Naši kapaciteti na jednom mestu",
        subtitle: "Izaberite prostor koji najbolje odgovara formatu vašeg događaja.",
        tabs: [
          {
            id: makeId("tab"),
            label: "Hala A",
            title: "Glavna izlagačka hala",
            description:
              "Klimatizovana sajamska hala idealna za velike izložbe, sajmove automobila, poljoprivrede i privredne manifestacije.",
            bullets: [
              "Velika visina plafona i kamionski pristup",
              "Kompletna elektro i internet mreža",
              "Obezbeđen prostor za registraciju posetilaca",
            ],
            imageUrl: hallInteriorImg,
            buttonText: "Detalji Hale A",
            buttonUrl: "/prostor",
          },
          {
            id: makeId("tab"),
            label: "Kongresna sala",
            title: "Konferencije i B2B susreti",
            description:
              "Savremeno opremljen prostor za stručne skupove, panele, prezentacije proizvoda i korporativne događaje.",
            bullets: [
              "Ozvučenje, projektori i brzi Wi-Fi",
              "Fleksibilan raspored sedenja",
              "Ketering i press zona u neposrednoj blizini",
            ],
            imageUrl: conferenceHallImg,
            buttonText: "Zakup sale",
            buttonUrl: "/prostor/zakup",
          },
          {
            id: makeId("tab"),
            label: "Otvoreni plato",
            title: "Eksterijer za velike eksponate",
            description:
              "Prostran otvoreni plato za poljoprivrednu mehanizaciju, komunalna vozila i koncerte na otvorenom.",
            bullets: [
              "Direktan pristup sa glavne saobraćajnice",
              "Parking za posetioce i teretna vozila",
              "Mogućnost postavljanja bina i šatora",
            ],
            imageUrl: eventAgricultureImg,
            buttonText: "Pošalji upit",
            buttonUrl: "/prostor/zakup",
          },
        ],
      };

    case "logoCarousel":
      return {
        id,
        type: "logoCarousel",
        style: { ...defaultStyle, bgTheme: "white", paddingY: "py-14" },
        title: "Institucije i partneri",
        subtitle: "Ponosni na dugogodišnju saradnju sa vodećim organizacijama i kompanijama.",
        grayscale: true,
        items: [
          { id: makeId("logo"), name: "Grad Kragujevac", linkUrl: "https://kragujevac.ls.gov.rs" },
          { id: makeId("logo"), name: "Privredna komora Srbije", linkUrl: "https://pks.rs" },
          { id: makeId("logo"), name: "RPK Šumadije", linkUrl: "#" },
          { id: makeId("logo"), name: "JKP Šumadija", linkUrl: "#" },
          { id: makeId("logo"), name: "Turistička organizacija KG", linkUrl: "#" },
        ],
      };

    case "teamGrid":
      return {
        id,
        type: "teamGrid",
        style: { ...defaultStyle, paddingY: "py-14" },
        title: "Upoznajte naš tim",
        subtitle: "Stručni saradnici zaduženi za organizaciju manifestacija i podršku izlagačima.",
        columns: 3,
        members: [
          {
            id: makeId("mem"),
            name: "Ana Jovanović",
            role: "Rukovodilac manifestacija",
            bio: "Koordinacija sajamskog kalendara i komunikacija sa glavnim izlagačima.",
            email: "info@sumadijasajam.rs",
            phone: "+381 34 503 500",
          },
          {
            id: makeId("mem"),
            name: "Stefan Đorđević",
            role: "Tehnička služba",
            bio: "Montaža štandova, elektro priključci i logistika u halama.",
            email: "info@sumadijasajam.rs",
          },
          {
            id: makeId("mem"),
            name: "Milica Ilić",
            role: "Marketing i PR",
            bio: "Promocija događaja, akreditacije medija i katalog izlagača.",
            email: "info@sumadijasajam.rs",
          },
        ],
      };

    case "beforeAfter":
      return {
        id,
        type: "beforeAfter",
        style: { ...defaultStyle, bgTheme: "surface", paddingY: "py-14", containerWidth: "max-w-5xl" },
        title: "Transformacija sajamske hale",
        subtitle: "Prevucite klizač levo ili desno da uporedite prostor pre i tokom sajma.",
        beforeLabel: "Prazna hala",
        afterLabel: "Tokom manifestacije",
        beforeImageUrl: hallInteriorImg,
        afterImageUrl: eventAgricultureImg,
      };

    case "videoEmbed":
      return {
        id,
        type: "videoEmbed",
        style: { ...defaultStyle, paddingY: "py-14", containerWidth: "max-w-5xl" },
        title: "Pogledajte atmosferu sa sajma",
        subtitle: "Kratak pregled najzanimljivijih trenutaka sa prethodnih manifestacija.",
        videoUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
        aspectRatio: "16/9",
        caption: "Zvanična video prezentacija Šumadija sajma",
      };

    case "timeline":
      return {
        id,
        type: "timeline",
        style: { ...defaultStyle, paddingY: "py-14", containerWidth: "max-w-5xl" },
        title: "Program i raspored aktivnosti",
        subtitle: "Primer satnice događaja prikazane kroz interaktivnu vremensku liniju.",
        items: [
          {
            id: makeId("tl"),
            timeOrDate: "10:00",
            title: "Otvaranje kapija i registracija",
            description: "Prijem izlagača, akreditacija medija i podela kataloga.",
            badge: "Dan 1",
          },
          {
            id: makeId("tl"),
            timeOrDate: "12:00",
            title: "Svečano otvaranje manifestacije",
            description: "Obraćanje organizatora, partnera i obilazak glavne hale.",
            badge: "Glavna bina",
          },
          {
            id: makeId("tl"),
            timeOrDate: "14:30",
            title: "B2B panel i prezentacije",
            description: "Stručni razgovori, predavanja i umrežavanje privrednika.",
            badge: "Kongresna sala",
          },
          {
            id: makeId("tl"),
            timeOrDate: "18:00",
            title: "Dodela priznanja i zatvaranje dana",
            description: "Svečana dodela nagrada najboljim izlagačima i učesnicima.",
            badge: "Svečanost",
          },
        ],
      };

    case "mapEmbed":
      return {
        id,
        type: "mapEmbed",
        style: { ...defaultStyle, paddingY: "py-14" },
        title: "Gde se nalazimo",
        subtitle: "Sajamski kompleks Šumadija sajam u Kragujevcu sa velikim parkingom.",
        query: "Šumadija sajam Kragujevac",
        height: "h-96",
        showAddressCard: true,
        address: "Save Kovačevića bb, 34000 Kragujevac",
      };
  }
}

export const BUILDER_TEMPLATES: Array<{
  id: string;
  label: string;
  description: string;
  build: () => AnyVisualBlock[];
}> = [
  {
    id: "full",
    label: "Sajamski Landing (Kompletan)",
    description: "Hero, odbrojavanje, brojke, prednosti, tabovi, utisci, FAQ i mapa",
    build: () => [
      createDefaultVisualBlock("hero"),
      createDefaultVisualBlock("countdownTimer"),
      createDefaultVisualBlock("statsCounter"),
      createDefaultVisualBlock("tabsShowcase"),
      createDefaultVisualBlock("featuresGrid"),
      createDefaultVisualBlock("testimonialSlider"),
      createDefaultVisualBlock("ctaBanner"),
      createDefaultVisualBlock("faqAccordion"),
      createDefaultVisualBlock("mapEmbed"),
    ],
  },
  {
    id: "exhibitors",
    label: "Ponuda i Cenovnik za Izlagače",
    description: "Hero, cenovnik paketa, pre/posle poređenje hale, CTA i kontakt",
    build: () => [
      createDefaultVisualBlock("hero"),
      createDefaultVisualBlock("pricingTable"),
      createDefaultVisualBlock("beforeAfter"),
      createDefaultVisualBlock("logoCarousel"),
      createDefaultVisualBlock("ctaBanner"),
      createDefaultVisualBlock("contactCard"),
    ],
  },
  {
    id: "program",
    label: "Program, Video i Govornici",
    description: "Naslov, vremenska linija, video, tim/govornici i galerija",
    build: () => [
      createDefaultVisualBlock("heading"),
      createDefaultVisualBlock("timeline"),
      createDefaultVisualBlock("videoEmbed"),
      createDefaultVisualBlock("teamGrid"),
      createDefaultVisualBlock("gallery"),
    ],
  },
  {
    id: "addons",
    label: "Showcase Elementor Pro & Addons",
    description: "Prikaz svih najpopularnijih dodataka na jednoj stranici",
    build: () => [
      createDefaultVisualBlock("countdownTimer"),
      createDefaultVisualBlock("pricingTable"),
      createDefaultVisualBlock("tabsShowcase"),
      createDefaultVisualBlock("testimonialSlider"),
      createDefaultVisualBlock("beforeAfter"),
      createDefaultVisualBlock("timeline"),
      createDefaultVisualBlock("teamGrid"),
      createDefaultVisualBlock("logoCarousel"),
      createDefaultVisualBlock("videoEmbed"),
      createDefaultVisualBlock("mapEmbed"),
    ],
  },
  {
    id: "faq",
    label: "Česta Pitanja i Kontakt",
    description: "Minimalan šablon za podršku posetiocima",
    build: () => [
      createDefaultVisualBlock("heading"),
      createDefaultVisualBlock("faqAccordion"),
      createDefaultVisualBlock("contactCard"),
      createDefaultVisualBlock("mapEmbed"),
    ],
  },
];

export const SAMPLE_BUILDER_PAGE: AnyVisualBlock[] = BUILDER_TEMPLATES[0].build();

/**
 * Checks whether an unknown block object belongs to the Visual Page Builder schema
 * (as opposed to legacy CMS blocks from `src/lib/cms/blocks.ts`).
 */
export function isVisualBlock(item: unknown): item is AnyVisualBlock {
  if (!item || typeof item !== "object") return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.type === "string" &&
    candidate.style !== null &&
    typeof candidate.style === "object"
  );
}

export function isVisualBlocksArray(blocks: unknown): blocks is AnyVisualBlock[] {
  return Array.isArray(blocks) && blocks.length > 0 && blocks.every(isVisualBlock);
}

/**
 * Converts existing legacy CMS blocks (`hero`, `richText`, `image`, `gallery`)
 * into editable Visual Builder blocks so opening an existing page preserves its content.
 */
export function legacyBlocksToVisualBlocks(
  legacyBlocks: unknown,
  pageTitle?: string,
  pageDescription?: string
): AnyVisualBlock[] {
  if (isVisualBlocksArray(legacyBlocks)) {
    return legacyBlocks;
  }

  const converted: AnyVisualBlock[] = [];
  const rawList = Array.isArray(legacyBlocks) ? legacyBlocks : [];

  for (const raw of rawList) {
    if (!raw || typeof raw !== "object") continue;
    const b = raw as Record<string, any>;

    if (b.type === "hero") {
      const hero = createDefaultVisualBlock("hero") as HeroVisualBlock;
      hero.title = String(b.title || pageTitle || hero.title);
      hero.subtitle = String(b.subtitle || pageDescription || "");
      hero.badge = "";
      if (b.image_url) hero.bgImageUrl = String(b.image_url);
      hero.primaryButtonText = b.cta_label ? String(b.cta_label) : "";
      hero.primaryButtonUrl = b.cta_url ? String(b.cta_url) : "";
      hero.secondaryButtonText = "";
      hero.secondaryButtonUrl = "";
      converted.push(hero);
    } else if (b.type === "richText") {
      const rt = createDefaultVisualBlock("richText") as RichTextVisualBlock;
      const content = String(b.content || "");
      rt.contentHtml = content.includes("<")
        ? content
        : content
            .split("\n")
            .map((p) => p.trim())
            .filter(Boolean)
            .map((p) => `<p>${p}</p>`)
            .join("");
      converted.push(rt);
    } else if (b.type === "image" && b.image_url) {
      const img = createDefaultVisualBlock("image") as ImageVisualBlock;
      img.imageUrl = String(b.image_url);
      img.alt = String(b.alt_text || pageTitle || "Slika");
      if (b.caption) img.caption = String(b.caption);
      converted.push(img);
    } else if (b.type === "gallery" && Array.isArray(b.images) && b.images.length > 0) {
      const gal = createDefaultVisualBlock("gallery") as GalleryVisualBlock;
      gal.title = String(b.title || "Galerija");
      gal.columns = b.columns === 2 || b.columns === 3 || b.columns === 4 ? b.columns : 3;
      gal.images = b.images.map((item: any, idx: number) => ({
        id: `gimg-${Date.now()}-${idx}`,
        url: String(item?.url || ""),
        caption: item?.caption ? String(item.caption) : undefined,
      }));
      converted.push(gal);
    }
  }

  // If page has no blocks yet, start with a clean Hero carrying the page title & description
  if (converted.length === 0 && pageTitle) {
    const hero = createDefaultVisualBlock("hero") as HeroVisualBlock;
    hero.badge = "Šumadija sajam";
    hero.title = pageTitle;
    hero.subtitle = pageDescription || "";
    hero.primaryButtonText = "";
    hero.primaryButtonUrl = "";
    hero.secondaryButtonText = "";
    hero.secondaryButtonUrl = "";
    converted.push(hero);
  }

  return converted;
}
