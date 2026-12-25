import { SeoMetadata } from "@/data/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Search } from "lucide-react";

interface SeoFormCardProps {
  seo?: SeoMetadata;
  onChange: (seo: SeoMetadata) => void;
}

export function SeoFormCard({ seo, onChange }: SeoFormCardProps) {
  const metaTitle = seo?.metaTitle || "";
  const metaDescription = seo?.metaDescription || "";
  const keywords = seo?.keywords || "";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Search className="w-5 h-5" />
          SEO Podešavanja
        </CardTitle>
        <CardDescription>Optimizacija za pretraživače (Google, Bing) i deljenje na društvenim mrežama.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="metaTitle">SEO Naslov (Meta Title)</Label>
            <span className={`text-xs ${metaTitle.length > 60 ? 'text-destructive' : 'text-muted-foreground'}`}>
              {metaTitle.length} / 60
            </span>
          </div>
          <Input 
            id="metaTitle" 
            value={metaTitle}
            onChange={(e) => onChange({ ...seo, metaTitle: e.target.value })}
            placeholder="Unesite naslov optimizovan za pretragu..."
          />
        </div>

        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="metaDescription">SEO Opis (Meta Description)</Label>
            <span className={`text-xs ${metaDescription.length > 160 ? 'text-destructive' : 'text-muted-foreground'}`}>
              {metaDescription.length} / 160
            </span>
          </div>
          <Textarea 
            id="metaDescription" 
            value={metaDescription}
            onChange={(e) => onChange({ ...seo, metaDescription: e.target.value })}
            placeholder="Kratak opis stranice koji će se prikazati u rezultatima pretrage..."
            className="min-h-[100px]"
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="keywords">Ključne reči (Keywords)</Label>
          <Input 
            id="keywords" 
            value={keywords}
            onChange={(e) => onChange({ ...seo, keywords: e.target.value })}
            placeholder="sajam, poljoprivreda, izlagači, kragujevac (odvojeno zarezom)"
          />
        </div>
        
        {/* Google SERP Preview Mock */}
        <div className="mt-6 p-4 border rounded-lg bg-muted/20">
          <h4 className="text-sm font-semibold mb-2">Pregled na Google-u (Preview)</h4>
          <div className="flex flex-col gap-1">
            <span className="text-[14px] text-[#1a0dab] font-medium hover:underline cursor-pointer truncate">
              {metaTitle || "Naslov stranice"} | Šumadija sajam
            </span>
            <span className="text-[12px] text-[#006621]">sumadijasajam.rs › ...</span>
            <span className="text-[13px] text-[#545454] line-clamp-2">
              {metaDescription || "Ovo je primer kako će opis vaše stranice izgledati u rezultatima pretrage. Trudite se da bude jasan i privlačan."}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
