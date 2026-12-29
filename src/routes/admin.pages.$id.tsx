import { useState, useEffect } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { getPageById, getPageBySlug, getPagePublicUrl, updatePageTranslation, PageWithTranslation } from "@/lib/api/pages";
import { PageBuilder } from "@/components/admin/blocks/PageBuilder";
import { AnyBlockType } from "@/lib/cms/blocks";
import { isVisualBlocksArray } from "@/lib/cms/visualBlocks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { ArrowLeft, Save, Layout, Globe, FileText, CheckCircle2, Eye, ExternalLink, History, Wand2 } from "lucide-react";
import { PageLivePreviewModal } from "@/components/admin/PageLivePreviewModal";
import { RevisionHistoryModal } from "@/components/admin/revisions/RevisionHistoryModal";
import { AiContentAssistant } from "@/components/admin/ai/AiContentAssistant";
import { saveRevision } from "@/lib/api/revisions";
import { logAuditEvent } from "@/lib/api/audit";

export const Route = createFileRoute("/admin/pages/$id")({
  loader: async ({ params }) => {
    let page = await getPageById(params.id, "sr-Latn");
    if (!page) {
      page = await getPageBySlug(params.id, "sr-Latn");
    }
    if (!page) {
      return {
        page: {
          id: params.id,
          slug: params.id,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          created_by: "admin",
          translation: {
            id: "trans-" + params.id,
            page_id: params.id,
            language_code: "sr-Latn",
            status: "DRAFT",
            title: "Nova Stranica",
            blocks: [],
            seo_metadata: {},
            published_at: null,
          },
        } as PageWithTranslation,
      };
    }
    return { page };
  },
  component: AdminPageEditor,
});

const formInputClass =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

function AdminPageEditor() {
  const { page } = Route.useLoaderData() as { page: PageWithTranslation };
  const navigate = useNavigate();

  // Local state for the page translation details
  const [title, setTitle] = useState(page.translation?.title || "");
  const [status, setStatus] = useState<string>(page.translation?.status || "DRAFT");
  const [category, setCategory] = useState<string>(page.translation?.seo_metadata?.category || "");
  const [blocks, setBlocks] = useState<any[]>(page.translation?.blocks || []);
  const usesVisualBuilder = isVisualBlocksArray(blocks);
  
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isRevisionsOpen, setIsRevisionsOpen] = useState(false);

  // Mark dirty if anything changes
  useEffect(() => {
    setIsDirty(true);
  }, [title, status, category, blocks]);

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
  }, [title, status, category, blocks]);

  const handleSave = async () => {
    setIsSaving(true);
    const { error } = await updatePageTranslation(page.id, {
      language_code: "sr-Latn",
      title,
      status: status as any,
      blocks,
      seo_metadata: { category: category.trim() },
    });
    
    setIsSaving(false);

    if (error) {
      toast.error("Greška pri čuvanju stranice: " + error.message);
    } else {
      setIsDirty(false);
      
      // Save revision snapshot
      saveRevision("page", page.id, title, { title, status, category, blocks }, `Izmena stranice ${title}`);
      
      // Log audit event
      logAuditEvent({
        action: "UPDATE",
        entity_type: "page",
        entity_id: page.id,
        entity_name: title || "Stranica",
        details: { status, category, blocksCount: blocks.length },
      });

      toast.success("Stranica je uspešno sačuvana!", {
        description: "Draft, kategorija i blokovi su ažurirani i sačuvana je nova verzija.",
      });
    }
  };

  return (
    <div className="space-y-6 pb-24 max-w-7xl mx-auto">
      {/* Sticky Header Bar */}
      <div className="sticky top-0 bg-background/80 backdrop-blur-md z-20 py-4 border-b flex flex-wrap items-center justify-between gap-4 -mx-4 px-4 sm:-mx-6 sm:px-6">
        <div className="flex items-center gap-4 min-w-0">
          <Button variant="outline" size="icon" asChild className="shrink-0">
            <Link to="/admin/pages">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-display font-semibold tracking-tight truncate">
                {title || "Uređivanje stranice"}
              </h1>
              {isDirty && (
                <Badge variant="secondary" className="text-[10px] bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30">
                  Nesačuvano
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono mt-0.5">
              <span className="truncate max-w-[140px]" title={page.id}>ID: {page.id}</span>
              <span>•</span>
              <a
                href={getPagePublicUrl(page.slug)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline inline-flex items-center gap-1 font-semibold"
                title="Pogledaj ovu stranicu na javnom sajtu"
              >
                <Globe className="h-3 w-3" />
                {getPagePublicUrl(page.slug)}
                <ExternalLink className="h-3 w-3 opacity-70" />
              </a>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <AiContentAssistant
            title={title}
            content={JSON.stringify(blocks || "")}
            onApplyExcerpt={() => {}}
            onApplyTranslation={(transTitle) => {
              setTitle(transTitle);
              setIsDirty(true);
            }}
          />

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsRevisionsOpen(true)}
            className="gap-1.5 text-xs h-8"
          >
            <History className="h-3.5 w-3.5 text-primary" />
            <span className="hidden sm:inline">Istorija verzija</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            asChild
            className="gap-1.5 text-xs h-8 border-primary/40 text-primary hover:bg-primary/10"
          >
            <a href={`/builder/${page.id}`} target="_blank" rel="noopener noreferrer">
              <Wand2 className="h-3.5 w-3.5 text-accent" />
              <span className="hidden sm:inline">Visual Builder</span>
              <ExternalLink className="h-3 w-3 opacity-60" />
            </a>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsPreviewOpen(true)}
            className="gap-2 text-xs h-8"
          >
            <Eye className="h-4 w-4" />
            Pretprikaz uživo
          </Button>
          <Button onClick={handleSave} disabled={isSaving} size="sm" className="gap-2 shadow-md h-8">
            <Save className="h-4 w-4" />
            {isSaving ? "Čuvanje..." : "Sačuvaj izmene"}
            <span className="hidden sm:inline-block text-[10px] opacity-70 bg-black/20 dark:bg-white/20 px-1.5 py-0.5 rounded font-mono">
              Ctrl+S
            </span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Editor & Settings */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4 border-b pb-2 flex items-center gap-2">
              <Layout className="h-5 w-5 text-primary" />
              Page Builder
            </h2>
            {usesVisualBuilder ? (
              <div className="rounded-xl border border-dashed border-primary/40 bg-primary/5 p-8 text-center space-y-3">
                <Wand2 className="h-8 w-8 text-accent mx-auto" />
                <div className="space-y-1">
                  <h3 className="text-base font-semibold">Ova stranica koristi Visual Builder</h3>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto">
                    Sadržaj stranice ({blocks.length} sekcija) kreiran je u novom Elementor Visual Builderu. Otvorite je u novom tabu da biste uređivali blokove i izgled bez gubitka stila.
                  </p>
                </div>
                <Button asChild className="gap-2 mt-2">
                  <a href={`/builder/${page.id}`} target="_blank" rel="noopener noreferrer">
                    <Wand2 className="h-4 w-4 text-accent" />
                    Otvori u Visual Builderu (novi tab)
                    <ExternalLink className="h-3.5 w-3.5 opacity-70" />
                  </a>
                </Button>
              </div>
            ) : (
              <PageBuilder blocks={blocks as AnyBlockType[]} onChange={setBlocks} />
            )}
          </Card>
        </div>

        {/* Right Column: Sidebar Options */}
        <div className="space-y-6">
          <Card className="p-6 space-y-5">
            <h3 className="font-semibold text-base border-b pb-3">Osnovna Podešavanja</h3>
            
            <div className="space-y-2">
              <Label htmlFor="pageTitle">Naslov Stranice (H1)</Label>
              <Input 
                id="pageTitle" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                placeholder="Glavni naslov stranice"
                className="font-medium"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Kategorija / Folder</Label>
              <Input 
                id="category" 
                value={category} 
                onChange={(e) => setCategory(e.target.value)} 
                placeholder="Npr: Izlagači, Posetioci, O nama"
              />
              <p className="text-[11px] text-muted-foreground">
                Kategorija služi za organizaciju u CMS listi bez menjanja javnog URL-a.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="pageStatus">Status Objavljivanja</Label>
              <select
                id="pageStatus"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={formInputClass}
              >
                <option value="DRAFT">Nacrt (Draft)</option>
                <option value="PUBLISHED">Objavljeno (Public)</option>
                <option value="ARCHIVED">Arhivirano</option>
              </select>
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span>Jezik: Srpski (Latinica)</span>
            </div>
          </Card>
          
          <Card className="p-6 space-y-4 bg-muted/20">
            <h3 className="font-semibold text-base border-b pb-3 flex items-center gap-2">
              <History className="h-4 w-4 text-primary" />
              Revizije & Verzije
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Svaki put kada sačuvate stranicu, sistem automatski čuva prethodnu verziju (Snapshot) u istoriju.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full text-xs gap-1.5 cursor-pointer"
              onClick={() => setIsRevisionsOpen(true)}
            >
              <History className="h-3.5 w-3.5 text-accent" />
              <span>Pregled i Vraćanje Verzija</span>
            </Button>
          </Card>
        </div>
      </div>

      <PageLivePreviewModal 
        open={isPreviewOpen} 
        onOpenChange={setIsPreviewOpen} 
        title={title} 
        blocks={blocks} 
      />

      <RevisionHistoryModal
        open={isRevisionsOpen}
        onOpenChange={setIsRevisionsOpen}
        entityType="page"
        entityId={page.id}
        onRestore={(snapshot) => {
          if (snapshot.title) setTitle(snapshot.title);
          if (snapshot.status) setStatus(snapshot.status);
          if (snapshot.category) setCategory(snapshot.category);
          if (snapshot.blocks) setBlocks(snapshot.blocks);
          setIsDirty(true);
        }}
      />
    </div>
  );
}
