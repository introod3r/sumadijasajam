import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, AlertCircle, Globe, Share2, Sparkles } from "lucide-react";

interface SeoPreviewProps {
  title: string;
  slug: string;
  excerpt: string;
  image?: string | undefined;
  category?: string | undefined;
  baseUrl?: string;
}

export function SeoPreview({
  title,
  slug,
  excerpt,
  image,
  category,
  baseUrl = "https://sumadijasajam.rs",
}: SeoPreviewProps) {
  const fullUrl = `${baseUrl}/dogadjaji/${slug || "naziv-dogadjaja"}`;

  const titleLength = title?.length || 0;
  const excerptLength = excerpt?.length || 0;

  // SEO Score calculation (0 - 100)
  const seoAnalysis = useMemo(() => {
    const checks = [
      {
        id: "title_exists",
        label: "Naslov događaja je unet",
        passed: titleLength > 5,
        weight: 20,
      },
      {
        id: "title_length",
        label: "Optimalna dužina naslova (40 - 65 karaktera)",
        passed: titleLength >= 40 && titleLength <= 65,
        weight: 15,
        info: `Trenutno: ${titleLength} karaktera`,
      },
      {
        id: "excerpt_exists",
        label: "Kratak opis (Excerpt / Meta description) je unet",
        passed: excerptLength > 20,
        weight: 25,
      },
      {
        id: "excerpt_length",
        label: "Optimalna dužina opisa (120 - 160 karaktera)",
        passed: excerptLength >= 120 && excerptLength <= 160,
        weight: 15,
        info: `Trenutno: ${excerptLength} karaktera`,
      },
      {
        id: "cover_image",
        label: "Naslovna fotografija je podešena",
        passed: Boolean(image && !image.includes("hero-venue")),
        weight: 15,
      },
      {
        id: "clean_slug",
        label: "Čista i optimizovana URL adresa (slug)",
        passed: Boolean(slug && /^[a-z0-9-]+$/.test(slug)),
        weight: 10,
      },
    ];

    const score = checks.reduce((acc, c) => acc + (c.passed ? c.weight : 0), 0);

    return { checks, score };
  }, [titleLength, excerptLength, image, slug]);

  return (
    <div className="space-y-6">
      {/* SEO Score Gauge */}
      <Card className="bg-gradient-to-br from-card via-card to-primary/5 border">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">SEO Optimizacija & Analiza</CardTitle>
            </div>
            <Badge
              variant={
                seoAnalysis.score >= 80
                  ? "default"
                  : seoAnalysis.score >= 50
                  ? "secondary"
                  : "destructive"
              }
              className="text-sm px-3 py-1 font-semibold"
            >
              Ocena: {seoAnalysis.score} / 100
            </Badge>
          </div>
          <CardDescription>
            Uvođenje dobrih SEO praksi za veću vidljivost na Google pretraživaču.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress value={seoAnalysis.score} className="h-2.5" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            {seoAnalysis.checks.map((check) => (
              <div
                key={check.id}
                className="flex items-start gap-2.5 p-2.5 rounded-md bg-muted/30 border text-xs"
              >
                {check.passed ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                )}
                <div>
                  <span className="font-medium text-foreground">{check.label}</span>
                  {check.info && (
                    <span className="block text-muted-foreground mt-0.5">{check.info}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Google Search Result Preview */}
      <Card>
        <CardHeader className="pb-3 border-b">
          <CardTitle className="text-base flex items-center gap-2">
            <Globe className="h-4 w-4 text-muted-foreground" />
            Pretprikaz na Google Pretrazi
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 space-y-2 font-sans">
          {/* Google snippet simulation */}
          <div className="p-4 bg-background border rounded-lg max-w-2xl space-y-1.5 shadow-sm">
            <div className="flex items-center gap-2 text-xs text-[#202124] dark:text-[#bdc1c6] truncate">
              <div className="w-4 h-4 rounded-full bg-primary/20 flex items-center justify-center text-[9px] font-bold text-primary">
                ŠS
              </div>
              <span className="truncate">sumadijasajam.rs</span>
              <span className="text-muted-foreground">› dogadjaji › {slug || "primer"}</span>
            </div>
            <h3 className="text-lg text-[#1a0dab] dark:text-[#8ab4f8] hover:underline font-normal line-clamp-1 cursor-pointer">
              {title || "Naziv događaja — Šumadija sajam Kragujevac"}
            </h3>
            <p className="text-xs text-[#4d5156] dark:text-[#bdc1c6] line-clamp-2 leading-relaxed">
              {excerpt ||
                "Unesite kratak opis događaja koji će se prikazivati korisnicima tokom pretrage na Guglu..."}
            </p>
          </div>

          <div className="flex justify-between text-[11px] text-muted-foreground px-1 pt-1">
            <span>Preporučena dužina naslova: 50-60 karaktera</span>
            <span>
              Dužina opisa: <strong className="text-foreground">{excerptLength}</strong> / 160
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Social Media Card Preview (Facebook / LinkedIn) */}
      <Card>
        <CardHeader className="pb-3 border-b">
          <CardTitle className="text-base flex items-center gap-2">
            <Share2 className="h-4 w-4 text-muted-foreground" />
            Pretprikaz deljenja na Društvenim Mrežama (Open Graph)
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="max-w-lg mx-auto border rounded-xl overflow-hidden shadow-md bg-card">
            <div className="aspect-[1.91/1] w-full bg-muted overflow-hidden relative">
              {image ? (
                <img src={image} alt="OG Cover" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground text-xs p-4 text-center">
                  <span>Nema izabrane naslovne slike</span>
                  <span className="text-[10px] opacity-70">
                    (Preporučena razmera: 1200 x 630 px)
                  </span>
                </div>
              )}
            </div>
            <div className="p-3 bg-muted/30 border-t space-y-1">
              <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider block">
                SUMADIJASAJAM.RS
              </span>
              <h4 className="font-semibold text-sm line-clamp-1 text-foreground">
                {title || "Naziv manifestacije na Šumadija sajmu"}
              </h4>
              <p className="text-xs text-muted-foreground line-clamp-2">
                {excerpt || "Detalji o predstojećoj sajamskoj manifestaciji u Kragujevcu."}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
