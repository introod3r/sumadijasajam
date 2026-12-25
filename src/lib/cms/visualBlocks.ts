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
  | "spacerDivider";

export interface VisualBlockStyle {
  bgTheme?: "transparent" | "white" | "surface" | "primary" | "dark" | "gradient";
  paddingY?: "py-4" | "py-8" | "py-14" | "py-20" | "py-28";
  containerWidth?: "max-w-3xl" | "max-w-5xl" | "max-w-7xl" | "w-full";
  borderRadius?: "rounded-none" | "rounded-lg" | "rounded-2xl" | "rounded-3xl";
  cardShadow?: "shadow-none" | "shadow-sm" | "shadow-md" | "shadow-xl" | "shadow-2xl";
  textAlign?: "text-left" | "text-center" | "text-right";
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
  overlayOpacity?: number; // 0 - 100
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
  iconName: string; // "Check", "Shield", "Calendar", "Sparkles", "Users", "MapPin", "Award", "Building"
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
  | SpacerDividerVisualBlock;

// Generator for new blocks with defaults
export function createDefaultVisualBlock(type: VisualBlockType): AnyVisualBlock {
  const id = `block-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
  const defaultStyle: VisualBlockStyle = {
    bgTheme: "transparent",
    paddingY: "py-14",
    containerWidth: "max-w-7xl",
    borderRadius: "rounded-lg",
    cardShadow: "shadow-none",
    textAlign: "text-left",
  };

  switch (type) {
    case "hero":
      return {
        id,
        type: "hero",
        style: { ...defaultStyle, bgTheme: "primary", paddingY: "py-24" },
        badge: "Šumadija Sajam 2026",
        title: "Kreirajte Vašu Izložbenu Priču",
        subtitle: "Najmoderniji sajamski i kongresni prostor u centralnoj Srbiji sa preko 15.000m².",
        imageUrl: "/src/assets/hero-venue.jpg",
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
        title: "Vrhunski Uslovi za Sve Učesnike",
        subtitle: "Sve što vam je potrebno za uspešnu prezentaciju na jednom mestu.",
        showDivider: true,
      };

    case "richText":
      return {
        id,
        type: "richText",
        style: { ...defaultStyle, paddingY: "py-6" },
        contentHtml: `<p>Šumadija sajam pruža kompletne tehničke, organizacione i logističke usluge za sve vrste manifestacija. Naš stručni tim vam stoji na raspolaganju od ideje do finalne realizacije vašeg štanda.</p>`,
      };

    case "featuresGrid":
      return {
        id,
        type: "featuresGrid",
        style: { ...defaultStyle, bgTheme: "surface", paddingY: "py-14" },
        title: "Ključne Prednosti",
        subtitle: "Pogodnosti koje izdvajaju Šumadija sajam od ostalih centara.",
        columns: 3,
        cardStyle: "elevated",
        items: [
          {
            id: "feat-1",
            iconName: "Building",
            title: "Prostrane Hale",
            description: "Moderne izlagačke hale sa kompletnom infrastrukturom i visokim plafonima.",
          },
          {
            id: "feat-2",
            iconName: "Shield",
            title: "24/7 Obezbeđenje",
            description: "Fizičko-tehničko obezbeđenje i video nadzor tokom celog trajanja sajma.",
          },
          {
            id: "feat-3",
            iconName: "Users",
            title: "Velika Posećenost",
            description: "Preko 50.000 poslovnih posetilaca i kupaca na godišnjem nivou.",
          },
        ],
      };

    case "ctaBanner":
      return {
        id,
        type: "ctaBanner",
        style: { ...defaultStyle, bgTheme: "primary", paddingY: "py-16", borderRadius: "rounded-2xl" },
        badge: "Rana prijava u toku",
        title: "Rezervišite Svoj Izlagački Štand Na Vreme",
        description: "Ostvarite popust do 15% za prijave u pretprodajnom periodu.",
        buttonText: "Pošaljite upit za štand",
        buttonUrl: "/izlagaci/prijava",
        secondaryButtonText: "Preuzmite cenovnik",
        secondaryButtonUrl: "/kontakt",
      };

    case "faqAccordion":
      return {
        id,
        type: "faqAccordion",
        style: { ...defaultStyle, paddingY: "py-14" },
        title: "Često Postavljana Pitanja",
        subtitle: "Pronađite brze odgovore na najvažnija pitanja o zakupu i učešću.",
        items: [
          {
            id: "faq-1",
            question: "Koje je radno vreme sajma za posetioce?",
            answer: "Sajam je otvoren svakog dana manifestacije od 10:00 do 19:00 časova.",
          },
          {
            id: "faq-2",
            question: "Kako mogu da se prijavim kao izlagač?",
            answer: "Prijavu možete popuniti online putem naše kontakt forme ili preuzeti formular sa stranice za izlagače.",
          },
          {
            id: "faq-3",
            question: "Da li je obezbeđen parking za izlagače i posetioce?",
            answer: "Da, Šumadija sajam poseduje veliki uređen parking prostor sa preko 500 mesta.",
          },
        ],
      };

    case "statsCounter":
      return {
        id,
        type: "statsCounter",
        style: { ...defaultStyle, bgTheme: "surface", paddingY: "py-10" },
        items: [
          { id: "stat-1", value: "20+", label: "Godina Tradicije", suffix: "" },
          { id: "stat-2", value: "35", label: "Sajamskih Manifestacija", suffix: "/god" },
          { id: "stat-3", value: "15.000", label: "Kvadratnih Metara", suffix: "m²" },
          { id: "stat-4", value: "50.000+", label: "Godišnjih Posetilaca", suffix: "" },
        ],
      };

    case "image":
      return {
        id,
        type: "image",
        style: { ...defaultStyle, paddingY: "py-8" },
        imageUrl: "/src/assets/hall-interior.jpg",
        altText: "Izlagačka hala Šumadija sajam",
        caption: "Centralna izlagačka hala pripremljena za manifestaciju",
        aspectRatio: "16/9",
        lightboxEnabled: true,
      };

    case "gallery":
      return {
        id,
        type: "gallery",
        style: { ...defaultStyle, paddingY: "py-12" },
        title: "Galerija Prostora i Događaja",
        columns: 3,
        images: [
          { id: "g-1", url: "/src/assets/hero-venue.jpg", caption: "Eksterijer sajma" },
          { id: "g-2", url: "/src/assets/hall-interior.jpg", caption: "Unutrašnjost hale" },
          { id: "g-3", url: "/src/assets/conference-hall.jpg", caption: "Kongresna sala" },
        ],
      };

    case "contactCard":
      return {
        id,
        type: "contactCard",
        style: { ...defaultStyle, bgTheme: "surface", paddingY: "py-12" },
        title: "Kontaktirajte Šumadija Sajam",
        phone: "+381 34 333 333",
        email: "info@sumadijasajam.rs",
        address: "Save Kovačevića bb, 34000 Kragujevac",
        workingHours: "Radnim danima: 08:00 - 16:00",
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
  }
}

// Sample starter template for page builder
export const SAMPLE_BUILDER_PAGE: AnyVisualBlock[] = [
  createDefaultVisualBlock("hero"),
  createDefaultVisualBlock("statsCounter"),
  createDefaultVisualBlock("heading"),
  createDefaultVisualBlock("featuresGrid"),
  createDefaultVisualBlock("ctaBanner"),
  createDefaultVisualBlock("faqAccordion"),
  createDefaultVisualBlock("contactCard"),
];
