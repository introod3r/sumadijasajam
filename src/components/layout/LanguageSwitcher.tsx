import React from "react";
import { useLanguage, Language } from "@/lib/i18n/LanguageContext";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Globe, Check } from "lucide-react";
import { cn } from "@/lib/utils";

const LANGUAGES: { code: Language; label: string; short: string; flag: string }[] = [
  { code: "sr-Latn", label: "Srpski (Latinica)", short: "LAT", flag: "🇷🇸" },
  { code: "sr-Cyrl", label: "Српски (Ћирилица)", short: "ЋИР", flag: "🇷🇸" },
  { code: "en", label: "English", short: "ENG", flag: "🇬🇧" },
];

export function LanguageSwitcher({ 
  className,
  variant = "outline" 
}: { 
  className?: string;
  variant?: "outline" | "ghost";
}) {
  const { language, setLanguage } = useLanguage();
  const current = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant={variant}
          size="sm"
          className={cn(
            "h-8 gap-1.5 px-2.5 text-xs font-semibold rounded-[var(--radius)] cursor-pointer select-none",
            className
          )}
          aria-label="Izbor jezika / Language selector"
        >
          <Globe className="h-3.5 w-3.5 opacity-70" />
          <span>{current.short}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[160px]">
        {LANGUAGES.map((item) => (
          <DropdownMenuItem
            key={item.code}
            onClick={() => setLanguage(item.code)}
            className="flex items-center justify-between text-xs py-2 cursor-pointer font-medium"
          >
            <span className="flex items-center gap-2">
              <span className="text-sm">{item.flag}</span>
              <span>{item.label}</span>
            </span>
            {language === item.code && (
              <Check className="h-3.5 w-3.5 text-primary ml-2" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
