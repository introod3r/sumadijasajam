import React, { createContext, useContext, useState, useEffect, useRef } from "react";

export type Language = "sr-Latn" | "sr-Cyrl" | "en";

export interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, defaultText?: string) => string;
  formatText: (text: string) => string;
}

const UI_DICTIONARY: Record<string, Record<Language, string>> = {
  // Navigation
  "nav.home": { "sr-Latn": "Početna", "sr-Cyrl": "Почетна", "en": "Home" },
  "nav.events": { "sr-Latn": "Događaji", "sr-Cyrl": "Догађаји", "en": "Events" },
  "nav.calendar": { "sr-Latn": "Kalendar", "sr-Cyrl": "Календар", "en": "Calendar" },
  "nav.archive": { "sr-Latn": "Arhiva", "sr-Cyrl": "Архива", "en": "Archive" },
  "nav.news": { "sr-Latn": "Vesti", "sr-Cyrl": "Вести", "en": "News" },
  "nav.exhibitors": { "sr-Latn": "Izlagači", "sr-Cyrl": "Излагачи", "en": "Exhibitors" },
  "nav.apply": { "sr-Latn": "Prijava", "sr-Cyrl": "Пријава", "en": "Application" },
  "nav.services": { "sr-Latn": "Usluge", "sr-Cyrl": "Услуге", "en": "Services" },
  "nav.gallery": { "sr-Latn": "Galerija", "sr-Cyrl": "Галерија", "en": "Gallery" },
  "nav.partners": { "sr-Latn": "Partneri", "sr-Cyrl": "Партнери", "en": "Partners" },
  "nav.contact": { "sr-Latn": "Kontakt", "sr-Cyrl": "Контакт", "en": "Contact" },
  "nav.location": { "sr-Latn": "Kako do nas", "sr-Cyrl": "Како до нас", "en": "Location" },

  // Buttons & CTAs
  "btn.search": { "sr-Latn": "Pretraga", "sr-Cyrl": "Претрага", "en": "Search" },
  "btn.search_placeholder": { "sr-Latn": "Pretražite sajt... (Ctrl + K)", "sr-Cyrl": "Претражите сајт... (Ctrl + K)", "en": "Search site... (Ctrl + K)" },
  "btn.apply_now": { "sr-Latn": "Prijavite se", "sr-Cyrl": "Пријавите се", "en": "Apply Now" },
  "btn.read_more": { "sr-Latn": "Saznaj više", "sr-Cyrl": "Сазнај више", "en": "Read More" },
  "btn.all_events": { "sr-Latn": "Svi događaji", "sr-Cyrl": "Сви догађаји", "en": "All Events" },
  "btn.all_news": { "sr-Latn": "Sve vesti", "sr-Cyrl": "Све вести", "en": "All News" },
  "btn.close": { "sr-Latn": "Zatvori", "sr-Cyrl": "Затвори", "en": "Close" },

  // Sections
  "section.upcoming_events": { "sr-Latn": "Predstojeće manifestacije", "sr-Cyrl": "Предстојеће манифестације", "en": "Upcoming Events" },
  "section.latest_news": { "sr-Latn": "Najnovije vesti", "sr-Cyrl": "Најновије вести", "en": "Latest News" },
  "section.partners": { "sr-Latn": "Partneri i Sponzori", "sr-Cyrl": "Партнери и Спонзори", "en": "Partners & Sponsors" },
  "section.about_venue": { "sr-Latn": "O sajamskom prostoru", "sr-Cyrl": "О сајамском простору", "en": "About Venue" },

  // Footer
  "footer.rights": { "sr-Latn": "Sva prava zadržana.", "sr-Cyrl": "Сва права задржана.", "en": "All rights reserved." },
  "footer.address": { "sr-Latn": "Save Kovačevića bb, 34000 Kragujevac, Srbija", "sr-Cyrl": "Саве Ковачевића бб, 34000 Крагујевац, Србија", "en": "Save Kovacevica bb, 34000 Kragujevac, Serbia" },
};

// Complete mapping for Serbian Latin to Cyrillic
const LAT_TO_CYR_MAP: Record<string, string> = {
  "dž": "џ", "Dž": "Џ", "DŽ": "Џ",
  "lj": "љ", "Lj": "Љ", "LJ": "Љ",
  "nj": "њ", "Nj": "Њ", "NJ": "Њ",
  "a": "а", "b": "б", "v": "в", "g": "г", "d": "д", "đ": "ђ", "e": "е", "ž": "ж",
  "z": "з", "i": "и", "j": "ј", "k": "к", "l": "л", "m": "м", "n": "н", "o": "о",
  "p": "п", "r": "р", "s": "с", "t": "т", "ć": "ћ", "u": "у", "f": "ф", "h": "х",
  "c": "ц", "č": "ч", "š": "ш",
  "A": "А", "B": "Б", "V": "В", "G": "Г", "D": "Д", "Đ": "Ђ", "E": "Е", "Ž": "Ж",
  "Z": "З", "I": "И", "J": "Ј", "K": "К", "L": "Л", "M": "М", "N": "Н", "O": "О",
  "P": "П", "R": "Р", "S": "С", "T": "Т", "Ć": "Ћ", "U": "У", "F": "Ф", "H": "Х",
  "C": "Ц", "Č": "Ч", "Š": "Ш",
};

const CYR_TO_LAT_MAP: Record<string, string> = {
  "џ": "dž", "Џ": "Dž",
  "љ": "lj", "Љ": "Lj",
  "њ": "nj", "Њ": "Nj",
  "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "ђ": "đ", "е": "e", "ž": "ž",
  "з": "z", "и": "i", "ј": "j", "к": "k", "л": "l", "м": "m", "н": "n", "о": "o",
  "п": "p", "р": "r", "с": "s", "т": "t", "ћ": "ć", "у": "u", "ф": "f", "х": "h",
  "ц": "c", "ч": "č", "ш": "š",
  "А": "A", "Б": "B", "В": "V", "Г": "G", "Д": "D", "Ђ": "Đ", "Е": "E", "Ж": "Ž",
  "З": "Z", "И": "I", "Ј": "J", "K": "K", "Л": "L", "М": "M", "N": "N", "О": "O",
  "П": "P", "Р": "R", "С": "S", "Т": "T", "Ћ": "Ć", "У": "U", "Ф": "F", "Х": "H",
  "Ц": "C", "Ч": "Č", "Ш": "Š",
};

export function latinToCyrillic(text: string): string {
  if (!text || typeof text !== "string") return text;
  // If it's a URL or email or technical string, skip
  if (text.includes("@") || text.startsWith("http") || (text.startsWith("/") && !text.includes(" "))) {
    return text;
  }

  let result = text;
  // Replace digraphs first
  result = result.replace(/dž/g, "џ").replace(/Dž/g, "Џ").replace(/DŽ/g, "Џ");
  result = result.replace(/lj/g, "љ").replace(/Lj/g, "Љ").replace(/LJ/g, "Љ");
  result = result.replace(/nj/g, "њ").replace(/Nj/g, "Њ").replace(/NJ/g, "Њ");
  
  // Replace single letters
  return result.split("").map((ch) => LAT_TO_CYR_MAP[ch] || ch).join("");
}

export function cyrillicToLatin(text: string): string {
  if (!text || typeof text !== "string") return text;
  return text.split("").map((ch) => CYR_TO_LAT_MAP[ch] || ch).join("");
}

const IGNORED_TAGS = new Set([
  "SCRIPT", 
  "STYLE", 
  "NOSCRIPT", 
  "TEXTAREA", 
  "INPUT", 
  "CODE", 
  "PRE", 
  "SVG", 
  "PATH"
]);

function shouldSkipNode(node: Node): boolean {
  if (!node.parentElement) return false;
  const tagName = node.parentElement.tagName;
  if (IGNORED_TAGS.has(tagName)) return true;
  if (node.parentElement.isContentEditable) return true;
  if (node.parentElement.closest(".no-transliterate, code, pre, [data-no-transliterate]")) return true;
  return false;
}

function processTextNode(node: Text, toCyrillic: boolean) {
  if (shouldSkipNode(node)) return;
  const current = node.nodeValue;
  if (!current || !current.trim()) return;

  if (toCyrillic) {
    if (!(node as any).__originalLatin) {
      (node as any).__originalLatin = current;
    }
    const converted = latinToCyrillic(current);
    if (converted !== current) {
      node.nodeValue = converted;
    }
  } else {
    if ((node as any).__originalLatin) {
      node.nodeValue = (node as any).__originalLatin;
      delete (node as any).__originalLatin;
    } else {
      const restored = cyrillicToLatin(current);
      if (restored !== current) {
        node.nodeValue = restored;
      }
    }
  }
}

function walkAndTransliterate(root: Node, toCyrillic: boolean) {
  if (!root) return;
  if (root.nodeType === Node.TEXT_NODE) {
    processTextNode(root as Text, toCyrillic);
    return;
  }
  
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    processTextNode(node as Text, toCyrillic);
    node = walker.nextNode();
  }
}

const LanguageContext = createContext<LanguageContextType>({
  language: "sr-Latn",
  setLanguage: () => {},
  t: (key, defaultText) => defaultText || key,
  formatText: (text) => text,
});

const STORAGE_KEY = "site_preferred_language";
const COOKIE_KEY = "site_lang";

export function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  return match ? decodeURIComponent(match[2]) : null;
}

export function setCookie(name: string, value: string, days: number = 365) {
  if (typeof document === "undefined") return;
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("sr-Latn");
  const [hasHydrated, setHasHydrated] = useState(false);

  // Initialize language preference after client hydration is complete
  useEffect(() => {
    setHasHydrated(true);
    if (typeof window !== "undefined") {
      const cookieVal = getCookie(COOKIE_KEY) as Language;
      const saved = (cookieVal || localStorage.getItem(STORAGE_KEY)) as Language;
      if (saved && (saved === "sr-Latn" || saved === "sr-Cyrl" || saved === "en")) {
        setLanguageState(saved);
        document.documentElement.lang = saved === "en" ? "en" : "sr";
      }
    }
  }, []);

  // Realtime Live DOM Transliteration Engine for Cyrillic (DEFERRED post-hydration)
  useEffect(() => {
    if (!hasHydrated || typeof window === "undefined" || typeof document === "undefined") return;

    let observer: MutationObserver | null = null;
    let timeoutId: any = null;

    // Defer execution out of the React hydration / render cycle
    timeoutId = setTimeout(() => {
      if (language === "sr-Cyrl") {
        walkAndTransliterate(document.body, true);

        let isUpdating = false;
        let pendingNodes: Node[] = [];
        let batchTimeout: any = null;

        observer = new MutationObserver((mutations) => {
          if (isUpdating) return;
          for (const mutation of mutations) {
            if (mutation.type === "childList") {
              mutation.addedNodes.forEach((added) => pendingNodes.push(added));
            } else if (mutation.type === "characterData") {
              pendingNodes.push(mutation.target);
            }
          }

          if (batchTimeout) clearTimeout(batchTimeout);
          batchTimeout = setTimeout(() => {
            if (pendingNodes.length === 0) return;
            isUpdating = true;
            try {
              const toProcess = [...pendingNodes];
              pendingNodes = [];
              toProcess.forEach((node) => {
                if (node.nodeType === Node.TEXT_NODE) {
                  processTextNode(node as Text, true);
                } else if (node.nodeType === Node.ELEMENT_NODE) {
                  walkAndTransliterate(node, true);
                }
              });
            } finally {
              isUpdating = false;
            }
          }, 80);
        });

        observer.observe(document.body, {
          childList: true,
          subtree: true,
          characterData: true,
        });
      } else {
        walkAndTransliterate(document.body, false);
      }
    }, 150);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (observer) observer.disconnect();
    };
  }, [language, hasHydrated]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, lang);
      setCookie(COOKIE_KEY, lang);
      document.documentElement.lang = lang === "en" ? "en" : "sr";
    }
  };

  const t = (key: string, defaultText?: string): string => {
    if (UI_DICTIONARY[key] && UI_DICTIONARY[key][language]) {
      return UI_DICTIONARY[key][language];
    }
    const fallback = defaultText || key;
    if (language === "sr-Cyrl") {
      return latinToCyrillic(fallback);
    }
    return fallback;
  };

  const formatText = (text: string): string => {
    if (!text) return "";
    if (language === "sr-Cyrl") {
      return latinToCyrillic(text);
    }
    return text;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, formatText }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

