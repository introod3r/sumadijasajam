import { Globe } from "lucide-react";
import { Button } from "@/components/ui/button";

export type SupportedLanguage = "sr" | "en";

interface LanguageSelectorProps {
  currentLanguage: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
}

export function LanguageSelector({ currentLanguage, onLanguageChange }: LanguageSelectorProps) {
  return (
    <div className="flex items-center gap-2 bg-muted/30 p-1.5 rounded-lg border border-border w-fit">
      <Globe className="w-4 h-4 ml-2 mr-1 text-muted-foreground" />
      <span className="text-sm font-medium mr-2 text-muted-foreground">Jezik unosa:</span>
      <div className="flex bg-background border rounded-md p-0.5">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onLanguageChange("sr")}
          className={`h-7 px-3 text-xs font-medium rounded-sm ${
            currentLanguage === "sr" 
              ? "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90" 
              : "hover:bg-muted"
          }`}
        >
          🇷🇸 Srpski
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onLanguageChange("en")}
          className={`h-7 px-3 text-xs font-medium rounded-sm ${
            currentLanguage === "en" 
              ? "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90" 
              : "hover:bg-muted"
          }`}
        >
          🇬🇧 English
        </Button>
      </div>
    </div>
  );
}
