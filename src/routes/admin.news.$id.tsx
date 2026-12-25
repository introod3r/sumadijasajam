import { useState, useEffect } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { getAdminNewsById, updateAdminNews, NewsWithTranslation } from "@/lib/api/news";
import { PageBuilder } from "@/components/admin/blocks/PageBuilder";
import { AnyBlockType } from "@/lib/cms/blocks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { ArrowLeft, Save, Layout, Globe, FileText, CheckCircle2, Eye, FolderOpen, Calendar as CalendarIcon, ExternalLink } from "lucide-react";
import { PageLivePreviewModal } from "@/components/admin/PageLivePreviewModal";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import { getFullMediaUrl } from "@/lib/api/storage";
import { LanguageSelector, SupportedLanguage } from "@/components/admin/i18n/LanguageSelector";
import { SeoFormCard } from "@/components/admin/seo/SeoFormCard";
import { SeoMetadata } from "@/data/types";

export const Route = createFileRoute("/admin/news/$id")({
  loader: async ({ params }) => {
    const [srItem, enItem] = await Promise.all([
      getAdminNewsById(params.id, "sr-Latn"),
      getAdminNewsById(params.id, "en"),
    ]);
    if (!srItem) {
      return {
        newsItem: {
          id: params.id,
          slug: params.id,
          category: "Vesti",
          featured: false,
          image_id: null,
          publish_date: new Date().toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          created_by: null,
          translation: {
            id: "trans-" + params.id,
            news_id: params.id,
            language_code: "sr-Latn",
            status: "DRAFT",
            title: "Vest",
            excerpt: "",
            content_blocks: [],
            seo_metadata: {},
            published_at: null,
          },
        } as NewsWithTranslation,
        enTranslation: null,
      };
    }
    return { newsItem: srItem, enTranslation: enItem?.translation || null };
  },
  component: AdminNewsEditor,
});

const formInputClass =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

function AdminNewsEditor() {
  const { newsItem, enTranslation } = Route.useLoaderData() as {
    newsItem: NewsWithTranslation;
    enTranslation: NewsWithTranslation["translation"];
  };
  const navigate = useNavigate();

  // Local state for SR translation details
  const [title, setTitle] = useState(newsItem.translation?.title || "");
  const [excerpt, setExcerpt] = useState(newsItem.translation?.excerpt || "");
  const [status, setStatus] = useState<string>(newsItem.translation?.status || "DRAFT");
  const [blocks, setBlocks] = useState<AnyBlockType[]>(newsItem.translation?.content_blocks || []);
  
  const [category, setCategory] = useState(newsItem.category || "");
  const [publishDate, setPublishDate] = useState(
    newsItem.publish_date ? new Date(newsItem.publish_date).toISOString().slice(0, 16) : ""
  );
  const [featured, setFeatured] = useState(newsItem.featured || false);
  const [imageUrl, setImageUrl] = useState(newsItem.image?.storage_path || newsItem.image_id || "");

  // SEO & Lang
  const [lang, setLang] = useState<SupportedLanguage>("sr");
  const [seo, setSeo] = useState<SeoMetadata>(newsItem.translation?.seo_metadata || {});
  
  // Hydrated English translation state from Supabase news_translations
  const [enTitle, setEnTitle] = useState(enTranslation?.title || "");
  const [enExcerpt, setEnExcerpt] = useState(enTranslation?.excerpt || "");
  const [enStatus, setEnStatus] = useState<string>(enTranslation?.status || "DRAFT");
  const [enBlocks, setEnBlocks] = useState<AnyBlockType[]>(enTranslation?.content_blocks || []);
  const [enSeo, setEnSeo] = useState<SeoMetadata>(enTranslation?.seo_metadata || {});

  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);

  // Mark dirty if anything changes
  useEffect(() => {
    setIsDirty(true);
  }, [title, excerpt, status, blocks, category, publishDate, featured, imageUrl, seo, enTitle, enExcerpt, enBlocks, enSeo]);

  // Initial load effect to clear initial dirty state
  useEffect(() => {
    setIsDirty(false);
  }, []);

  // Keyboard shortcut Ctrl+S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [title, excerpt, status, blocks, category, publishDate, featured, imageUrl, seo, enTitle, enExcerpt, enBlocks, enSeo]);

  const handleSave = async () => {
    setIsSaving(true);
    
    // Convert local datetime to ISO if needed
    const isoPublishDate = publishDate ? new Date(publishDate).toISOString() : null;
    
    const { error } = await updateAdminNews(
      newsItem.id,
      {
        category,
        publish_date: isoPublishDate,
        featured,
        image_id: imageUrl || null,
      },
      {
        language_code: lang === "sr" ? "sr-Latn" : "en",
        title: lang === "sr" ? title : enTitle,
        excerpt: lang === "sr" ? excerpt : enExcerpt,
        status: (lang === "sr" ? status : enStatus) as any,
        content_blocks: lang === "sr" ? blocks : enBlocks,
        seo_metadata: lang === "sr" ? seo : enSeo,
      }
    );
    
    setIsSaving(false);

    if (error) {
      toast.error("Greška pri čuvanju vesti: " + error.message);
    } else {
      setIsDirty(false);
      toast.success("Vest je uspešno sačuvana!", {
        description: "Podaci su ažurirani.",
      });
    }
  };

  return (
    <div className="space-y-6 pb-24 max-w-7xl mx-auto">
      {/* Sticky Header Bar */}
      <div className="sticky top-0 bg-background/80 backdrop-blur-md z-20 py-4 border-b flex flex-wrap items-center justify-between gap-4 -mx-4 px-4 sm:-mx-6 sm:px-6">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <Button variant="outline" size="icon" asChild className="shrink-0">
            <Link to="/admin/news">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-display font-semibold tracking-tight truncate">
                {title || "Uređivanje vesti"}
              </h1>
              {isDirty && (
                <Badge variant="secondary" className="text-[10px] bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30">
                  Nesačuvano
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono mt-0.5">
              <span className="truncate max-w-[140px]" title={newsItem.id}>ID: {newsItem.id}</span>
              <span>•</span>
              <a
                href={`/vesti/${newsItem.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline inline-flex items-center gap-1 font-semibold"
                title="Pogledaj ovu vest na javnom sajtu"
              >
                <Globe className="h-3 w-3" />
                /vesti/{newsItem.slug}
                <ExternalLink className="h-3 w-3 opacity-70" />
              </a>
            </div>
          </div>
          <div className="ml-4 border-l pl-4">
            <LanguageSelector currentLanguage={lang} onLanguageChange={setLang} />
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsPreviewOpen(true)}
            className="gap-2 text-xs"
          >
            <Eye className="h-4 w-4" />
            Pretprikaz
          </Button>
          <Button onClick={handleSave} disabled={isSaving} size="sm" className="gap-2 shadow-md">
            <Save className="h-4 w-4" />
            {isSaving ? "Čuvanje..." : "Sačuvaj izmene"}
            <span className="hidden sm:inline-block text-[10px] opacity-70 bg-black/20 dark:bg-white/20 px-1.5 py-0.5 rounded font-mono">
              Ctrl+S
            </span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Editor & Blocks */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6 space-y-6">
            <h2 className="text-lg font-semibold mb-4 border-b pb-2 flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Osnovni podaci vesti
            </h2>
            
            <div className="space-y-2">
              <Label htmlFor="title">Naslov Vesti</Label>
              <Input
                id="title"
                value={lang === "sr" ? title : enTitle}
                onChange={(e) => lang === "sr" ? setTitle(e.target.value) : setEnTitle(e.target.value)}
                className="font-medium text-lg"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="excerpt">Kratak opis (Excerpt)</Label>
              <Textarea
                id="excerpt"
                value={lang === "sr" ? excerpt : enExcerpt}
                onChange={(e) => lang === "sr" ? setExcerpt(e.target.value) : setEnExcerpt(e.target.value)}
                placeholder="Unesite kratak opis vesti koji će se prikazivati na karticama i u pretrazi..."
                rows={3}
              />
            </div>
            
            <div className="space-y-2">
              <Label>Naslovna slika vesti</Label>
              <div className="flex gap-2">
                <Input 
                  value={imageUrl} 
                  onChange={(e) => setImageUrl(e.target.value)} 
                  placeholder="URL slike..."
                  readOnly
                />
                <Button type="button" variant="outline" onClick={() => setIsMediaPickerOpen(true)}>
                  <FolderOpen className="h-4 w-4 mr-2" />
                  Browse
                </Button>
              </div>
              {imageUrl && (
                <div className="mt-2 aspect-video w-48 rounded-md overflow-hidden border bg-muted">
                  <img src={getFullMediaUrl(imageUrl)} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4 border-b pb-2 flex items-center gap-2">
              <Layout className="h-5 w-5 text-primary" />
              Telo vesti (Block Builder)
            </h2>
            <PageBuilder 
              blocks={lang === "sr" ? blocks : enBlocks} 
              onChange={lang === "sr" ? setBlocks : setEnBlocks} 
            />
          </Card>
          
          <SeoFormCard 
            seo={lang === "sr" ? seo : enSeo}
            onChange={lang === "sr" ? setSeo : setEnSeo}
          />
        </div>

        {/* Right Column: Sidebar Options */}
        <div className="space-y-6">
          <Card className="p-6 space-y-5">
            <h3 className="font-semibold text-base border-b pb-3">Objavljivanje</h3>
            
            <div className="space-y-2">
              <Label htmlFor="status">Status Objavljivanja</Label>
              <select
                id="status"
                className={formInputClass}
                value={lang === "sr" ? status : enStatus}
                onChange={(e) => (lang === "sr" ? setStatus(e.target.value) : setEnStatus(e.target.value))}
              >
                <option value="DRAFT">DRAFT (Samo za administratore)</option>
                <option value="REVIEW">REVIEW (Na pregledu)</option>
                <option value="PUBLISHED">PUBLISHED (Javno objavljeno)</option>
                <option value="ARCHIVED">ARCHIVED (Arhivirano)</option>
              </select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="publishDate">Datum objave</Label>
              <div className="relative">
                <Input
                  id="publishDate"
                  type="datetime-local"
                  value={publishDate}
                  onChange={(e) => setPublishDate(e.target.value)}
                />
              </div>
            </div>
          </Card>

          <Card className="p-6 space-y-5">
            <h3 className="font-semibold text-base border-b pb-3">Kategorizacija</h3>
            
            <div className="space-y-2">
              <Label htmlFor="category">Kategorija</Label>
              <Input
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="npr. Sajam Turizma"
              />
            </div>
            
            <div className="flex items-center gap-2 mt-4 pt-4 border-t">
              <input 
                type="checkbox" 
                id="featured" 
                checked={featured} 
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <Label htmlFor="featured" className="cursor-pointer">
                Izdvojena vest (Featured)
              </Label>
            </div>
          </Card>
          
          <Card className="p-6 space-y-4">
            <h3 className="font-semibold text-base border-b pb-3">Status Jezika</h3>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span>Jezik: {lang === "sr" ? "Srpski (Latinica)" : "Engleski"}</span>
            </div>
          </Card>
        </div>
      </div>

      <PageLivePreviewModal 
        open={isPreviewOpen} 
        onOpenChange={setIsPreviewOpen} 
        title={title} 
        blocks={blocks}
        type="news"
        metadata={{
          excerpt: excerpt,
          category: category,
          date: publishDate,
          imageUrl: imageUrl
        }}
      />

      <MediaPickerModal 
        open={isMediaPickerOpen} 
        onOpenChange={setIsMediaPickerOpen} 
        onSelect={(url) => setImageUrl(url)} 
        title="Izaberi naslovnu sliku vesti" 
      />
    </div>
  );
}
