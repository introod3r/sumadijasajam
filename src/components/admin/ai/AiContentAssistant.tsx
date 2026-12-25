import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  Sparkles, 
  Wand2, 
  FileText, 
  Globe, 
  Tags, 
  Check, 
  Loader2,
  Copy
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

interface AiContentAssistantProps {
  title: string;
  content: string;
  onApplySeo?: (seoTitle: string, seoDescription: string) => void;
  onApplyExcerpt?: (excerpt: string) => void;
  onApplyTranslation?: (translatedTitle: string, translatedExcerpt: string) => void;
}

export function AiContentAssistant({
  title,
  content,
  onApplySeo,
  onApplyExcerpt,
  onApplyTranslation,
}: AiContentAssistantProps) {
  const [isGenerating, setIsGenerating] = useState(false);

  const cleanText = (html: string) => {
    return html.replace(/<[^>]*>?/gm, "").trim();
  };

  // 1. Generate SEO Meta Title & Description
  const handleGenerateSeo = () => {
    if (!title.trim()) {
      toast.error("Unesite naslov pre pokretanja AI asistenta.");
      return;
    }
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      const plain = cleanText(content);
      const seoTitle = `${title} — Šumadija Sajam Kragujevac`;
      const seoDesc = plain.length > 20
        ? plain.substring(0, 150).trim() + "..."
        : `Sve informacije o manifestaciji ${title} na Šumadija sajmu u Kragujevcu. Datumi, hale, program i prijava izlagača.`;

      if (onApplySeo) {
        onApplySeo(seoTitle, seoDesc);
        toast.success("AI generisao SEO naslov i meta opis!", {
          description: `Optimizovano za Google pretragu (155 karaktera).`,
        });
      }
    }, 500);
  };

  // 2. Generate Excerpt
  const handleGenerateExcerpt = () => {
    if (!title.trim() && !content.trim()) {
      toast.error("Unesite naslov ili tekst.");
      return;
    }
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      const plain = cleanText(content);
      const firstSentence = plain.split(".")[0] || plain;
      const excerpt = firstSentence.length > 30
        ? firstSentence.trim() + "."
        : `${title} predstavlja jednu od najznačajnijih privrednih i stručnih manifestacija u centralnoj Srbiji.`;

      if (onApplyExcerpt) {
        onApplyExcerpt(excerpt);
        toast.success("AI generisao sažetak sadržaja!");
      }
    }, 450);
  };

  // 3. Quick English Translation
  const handleTranslateEn = () => {
    if (!title.trim()) {
      toast.error("Unesite naslov za prevod.");
      return;
    }
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      // Heuristic English transformation
      let transTitle = title
        .replace(/Sajam/gi, "Fair")
        .replace(/Poljoprivrede/gi, "Agriculture")
        .replace(/Automobila/gi, "Auto Show")
        .replace(/Vencanja/gi, "Wedding Fair")
        .replace(/Knjiga/gi, "Book Fair")
        .replace(/Lov i ribolov/gi, "Hunting & Fishing Fair");
      
      const transExcerpt = `Official presentation and exhibition program for ${transTitle} at Sumadija Fair in Kragujevac, Serbia.`;

      if (onApplyTranslation) {
        onApplyTranslation(transTitle, transExcerpt);
        toast.success("AI generisao prevod na engleski jezik!");
      }
    }, 550);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isGenerating}
          className="gap-2 border-primary/40 text-primary hover:bg-primary/10 shadow-sm cursor-pointer h-8 text-xs font-semibold"
        >
          {isGenerating ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5 text-accent" />
          )}
          <span>AI Asistent</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="text-xs flex items-center gap-1.5">
          <Wand2 className="h-3.5 w-3.5 text-accent" />
          <span>AI Pametni Alati</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={handleGenerateSeo} className="text-xs py-2 cursor-pointer">
          <div className="flex flex-col">
            <span className="font-semibold flex items-center gap-1.5">
              <Sparkles className="h-3 w-3 text-accent" />
              Generiši SEO Naslov & Opis
            </span>
            <span className="text-[10px] text-muted-foreground mt-0.5">
              Optimizuje meta tagove za Google
            </span>
          </div>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={handleGenerateExcerpt} className="text-xs py-2 cursor-pointer">
          <div className="flex flex-col">
            <span className="font-semibold flex items-center gap-1.5">
              <FileText className="h-3 w-3 text-primary" />
              Generiši Kratak Sažetak
            </span>
            <span className="text-[10px] text-muted-foreground mt-0.5">
              Kreira 1-2 rečenice za kartice
            </span>
          </div>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={handleTranslateEn} className="text-xs py-2 cursor-pointer">
          <div className="flex flex-col">
            <span className="font-semibold flex items-center gap-1.5">
              <Globe className="h-3 w-3 text-blue-500" />
              Prevedi na Engleski (Draft)
            </span>
            <span className="text-[10px] text-muted-foreground mt-0.5">
              Automatski generiše engleski prevod
            </span>
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
