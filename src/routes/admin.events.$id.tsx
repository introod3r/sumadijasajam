import { useState, useEffect } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { getEventById, getEventBySlug, updateEvent } from "@/lib/api/events";
import type { FairEvent, EventProgramItem, EventCategory, EventStatus } from "@/data/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import {
  Save,
  ArrowLeft,
  Plus,
  Trash2,
  Image as ImageIcon,
  FileText,
  Eye,
  Sparkles,
  ArrowUp,
  ArrowDown,
  Calendar,
  Layers,
  Wand2,
  FolderOpen,
  CheckCircle2,
  Globe,
  ExternalLink,
  History,
} from "lucide-react";
import { CATEGORY_LABELS, STATUS_LABELS } from "@/lib/format";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import { SeoPreview } from "@/components/admin/SeoPreview";
import { EventLivePreviewModal } from "@/components/admin/EventLivePreviewModal";
import { LanguageSelector, SupportedLanguage } from "@/components/admin/i18n/LanguageSelector";
import { SeoFormCard } from "@/components/admin/seo/SeoFormCard";
import { RevisionHistoryModal } from "@/components/admin/revisions/RevisionHistoryModal";
import { AiContentAssistant } from "@/components/admin/ai/AiContentAssistant";
import { saveRevision } from "@/lib/api/revisions";
import { logAuditEvent } from "@/lib/api/audit";
import { SeoMetadata } from "@/data/types";

export const Route = createFileRoute("/admin/events/$id")({
  loader: async ({ params }) => {
    let event = await getEventById(params.id, "sr-Latn");
    if (!event) {
      event = await getEventBySlug(params.id, "sr-Latn");
    }
    if (!event) {
      return {
        event: {
          id: params.id,
          slug: params.id,
          title: "Događaj",
          category: "sajam",
          status: "planiran",
          startDate: new Date().toISOString().slice(0, 10),
          endDate: new Date().toISOString().slice(0, 10),
          dateConfirmed: false,
          location: "Šumadija sajam, Kragujevac",
          hall: "Hala A",
          organizer: "Šumadija sajam",
          image: "",
          featured: false,
          program: [],
          exhibitors: [],
          documents: [],
          description: [],
        } as FairEvent,
      };
    }
    return { event };
  },
  component: AdminEventEditor,
});

const formInputClass =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

function AdminEventEditor() {
  const { event } = Route.useLoaderData() as { event: FairEvent };
  const navigate = useNavigate();

  const [formData, setFormData] = useState<Partial<FairEvent>>({
    ...event,
    description: [...(event.description || [])],
    program: (event.program || []).map((p) => ({ ...p })),
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [lang, setLang] = useState<SupportedLanguage>("sr");

  // Modals
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isRevisionsOpen, setIsRevisionsOpen] = useState(false);

  // Auto-mark dirty when formData changes
  const updateField = (field: keyof FairEvent | string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setIsDirty(true);
  };

  // Helper for translated fields (title, excerpt, etc.)
  const getLocalized = (field: keyof FairEvent) => {
    if (lang === "sr") return formData[field] as string;
    return formData.translations?.en?.[field] as string || "";
  };

  const updateLocalized = (field: keyof FairEvent, value: string) => {
    if (lang === "sr") {
      updateField(field, value);
    } else {
      setFormData((prev) => ({
        ...prev,
        translations: {
          ...prev.translations,
          en: {
            ...(prev.translations?.en || {}),
            [field]: value,
          },
        },
      }));
      setIsDirty(true);
    }
  };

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
  }, [formData]);

  const handleSave = async () => {
    setIsSaving(true);
    const { error } = await updateEvent(event.id, formData);
    setIsSaving(false);

    if (error) {
      toast.error("Greška pri čuvanju izmena: " + error.message);
    } else {
      setIsDirty(false);
      
      // Save revision snapshot
      saveRevision("event", event.id, formData.title, formData, `Izmena manifestacije`);
      
      // Log audit event
      logAuditEvent({
        action: "UPDATE",
        entity_type: "event",
        entity_id: event.id,
        entity_name: formData.title || "Događaj",
        details: { status: formData.status, category: formData.category, hall: formData.hall },
      });

      toast.success("Izmene su uspešno sačuvane!", {
        description: "Događaj je ažuriran i sačuvana je nova verzija u istoriji revizija.",
      });
    }
  };

  const handleGenerateSlug = () => {
    if (!formData.title) return;
    const generated = formData.title
      .toLowerCase()
      .trim()
      .replace(/[čć]/g, "c")
      .replace(/š/g, "s")
      .replace(/ž/g, "z")
      .replace(/đ/g, "dj")
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
    updateField("slug", generated);
    toast.info("Generisan nov URL slug: " + generated);
  };

  // Program Handlers
  const handleProgramAdd = () => {
    const newProg = [
      ...(formData.program || []),
      { day: "", time: "", title: "", description: "" },
    ];
    updateField("program", newProg);
  };

  const handleProgramChange = (index: number, field: keyof EventProgramItem, value: string) => {
    const newProgram = [...(formData.program || [])];
    const current = newProgram[index] || { day: "", time: "", title: "" };
    newProgram[index] = { ...current, [field]: value };
    updateField("program", newProgram);
  };

  const handleProgramDelete = (index: number) => {
    const newProgram = [...(formData.program || [])];
    newProgram.splice(index, 1);
    updateField("program", newProgram);
  };

  const handleProgramMove = (index: number, direction: "up" | "down") => {
    const prog = [...(formData.program || [])];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= prog.length || !prog[index] || !prog[targetIdx]) return;
    const temp = prog[index]!;
    prog[index] = prog[targetIdx]!;
    prog[targetIdx] = temp;
    updateField("program", prog);
  };

  // Block Description Handlers
  const currentDescription = lang === "sr" ? formData.description : formData.translations?.en?.description;
  const handleBlockChange = (index: number, value: string) => {
    const newDesc = [...(currentDescription || [])];
    newDesc[index] = value;
    if (lang === "sr") {
      updateField("description", newDesc);
    } else {
      setFormData((prev) => ({
        ...prev,
        translations: {
          ...prev.translations,
          en: { ...(prev.translations?.en || {}), description: newDesc },
        },
      }));
      setIsDirty(true);
    }
  };

  const handleBlockAdd = () => {
    const newDesc = [...(currentDescription || []), "Novi paragraf..."];
    if (lang === "sr") {
      updateField("description", newDesc);
    } else {
      setFormData((prev) => ({
        ...prev,
        translations: {
          ...prev.translations,
          en: { ...(prev.translations?.en || {}), description: newDesc },
        },
      }));
      setIsDirty(true);
    }
  };

  const handleBlockDelete = (index: number) => {
    const newDesc = [...(currentDescription || [])];
    newDesc.splice(index, 1);
    if (lang === "sr") {
      updateField("description", newDesc);
    } else {
      setFormData((prev) => ({
        ...prev,
        translations: {
          ...prev.translations,
          en: { ...(prev.translations?.en || {}), description: newDesc },
        },
      }));
      setIsDirty(true);
    }
  };

  const handleBlockMove = (index: number, direction: "up" | "down") => {
    const desc = [...(currentDescription || [])];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= desc.length || desc[index] === undefined || desc[targetIdx] === undefined) return;
    const temp = desc[index]!;
    desc[index] = desc[targetIdx]!;
    desc[targetIdx] = temp;
    if (lang === "sr") {
      updateField("description", desc);
    } else {
      setFormData((prev) => ({
        ...prev,
        translations: {
          ...prev.translations,
          en: { ...(prev.translations?.en || {}), description: desc },
        },
      }));
      setIsDirty(true);
    }
  };

  return (
    <div className="space-y-6 pb-24 max-w-7xl mx-auto">
      {/* Sticky Header Bar */}
      <div className="sticky top-0 bg-background/80 backdrop-blur-md z-20 py-4 border-b flex flex-wrap items-center justify-between gap-4 -mx-4 px-4 sm:-mx-6 sm:px-6">
        <div className="flex items-center gap-4 min-w-0">
          <Button variant="outline" size="icon" asChild className="shrink-0">
            <Link to="/admin/events">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-display font-semibold tracking-tight truncate">
                {formData.title || "Uređivanje događaja"}
              </h1>
              {isDirty && (
                <Badge variant="secondary" className="text-[10px] bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30">
                  Nesačuvano
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono mt-0.5">
              <span className="truncate max-w-[140px]" title={event.id}>ID: {event.id}</span>
              <span>•</span>
              <a
                href={`/dogadjaji/${formData.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline inline-flex items-center gap-1 font-semibold"
                title="Pogledaj ovu manifestaciju na javnom sajtu"
              >
                <Globe className="h-3 w-3" />
                /dogadjaji/{formData.slug}
                <ExternalLink className="h-3 w-3 opacity-70" />
              </a>
            </div>
          </div>
          <div className="ml-4 border-l pl-4">
            <LanguageSelector currentLanguage={lang} onLanguageChange={setLang} />
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <AiContentAssistant
            title={formData.title || ""}
            content={typeof formData.description === "string" ? formData.description : JSON.stringify(formData.description || "")}
            onApplySeo={(seoTitle, seoDesc) => {
              setFormData((prev) => ({
                ...prev,
                seo_metadata: {
                  ...prev.seo_metadata,
                  meta_title: seoTitle,
                  meta_description: seoDesc,
                },
              }));
              setIsDirty(true);
            }}
            onApplyExcerpt={(excerpt) => {
              updateField("excerpt", excerpt);
            }}
            onApplyTranslation={(transTitle, transExcerpt) => {
              setFormData((prev) => ({
                ...prev,
                translations: {
                  ...prev.translations,
                  en: {
                    ...(prev.translations?.en || {}),
                    title: transTitle,
                    excerpt: transExcerpt,
                  },
                },
              }));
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

      {/* Main Tabs Navigation */}
      <Tabs defaultValue="global" className="w-full">
        <TabsList className="w-full justify-start rounded-xl border bg-muted/40 p-1 mb-6 h-auto flex-wrap gap-1">
          <TabsTrigger value="global" className="gap-2 px-4 py-2 text-xs sm:text-sm font-medium">
            <Layers className="h-4 w-4" />
            Osnovno
          </TabsTrigger>
          <TabsTrigger value="content" className="gap-2 px-4 py-2 text-xs sm:text-sm font-medium">
            <FileText className="h-4 w-4" />
            Sadržaj & Blokovi
          </TabsTrigger>
          <TabsTrigger value="program" className="gap-2 px-4 py-2 text-xs sm:text-sm font-medium">
            <Calendar className="h-4 w-4" />
            Program & Satnica ({formData.program?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="media" className="gap-2 px-4 py-2 text-xs sm:text-sm font-medium">
            <ImageIcon className="h-4 w-4" />
            Mediji & Slike
          </TabsTrigger>
          <TabsTrigger value="seo" className="gap-2 px-4 py-2 text-xs sm:text-sm font-medium">
            <Sparkles className="h-4 w-4" />
            SEO & Društvene mreže
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: OSNOVNO (General settings) */}
        <TabsContent value="global" className="space-y-6 mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card className="p-6 space-y-5">
                <h3 className="font-semibold text-base border-b pb-3">Identifikacija Događaja</h3>

                <div className="space-y-2">
                  <Label htmlFor="title">Naslov manifestacije</Label>
                  <Input
                    id="title"
                    className="text-base font-medium"
                    value={getLocalized("title")}
                    onChange={(e) => updateLocalized("title", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="slug">URL Slug (Putanja)</Label>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleGenerateSlug}
                      className="h-7 text-xs gap-1 text-primary"
                    >
                      <Wand2 className="h-3 w-3" />
                      Auto-generiši slug
                    </Button>
                  </div>
                  <Input
                    id="slug"
                    className="font-mono text-xs"
                    value={formData.slug || ""}
                    onChange={(e) => updateField("slug", e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="space-y-2">
                    <Label htmlFor="category">Kategorija sajma</Label>
                    <select
                      id="category"
                      className={formInputClass}
                      value={formData.category}
                      onChange={(e) => updateField("category", e.target.value as EventCategory)}
                    >
                      {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
                        <option key={val} value={val}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status">Ciklus događaja</Label>
                    <select
                      id="status"
                      className={formInputClass}
                      value={formData.status}
                      onChange={(e) => updateField("status", e.target.value as EventStatus)}
                    >
                      {Object.entries(STATUS_LABELS).map(([val, label]) => (
                        <option key={val} value={val}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </Card>

              <Card className="p-6 space-y-5">
                <h3 className="font-semibold text-base border-b pb-3">Lokacija & Organizator</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="hall">Hala / Prostor</Label>
                    <Input
                      id="hall"
                      placeholder="npr. Hala 1"
                      value={formData.hall || ""}
                      onChange={(e) => updateField("hall", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Grad / Adresa</Label>
                    <Input
                      id="location"
                      placeholder="Kragujevac"
                      value={formData.location || ""}
                      onChange={(e) => updateField("location", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="organizer">Organizator</Label>
                    <Input
                      id="organizer"
                      placeholder="Šumadija sajam d.o.o."
                      value={formData.organizer || ""}
                      onChange={(e) => updateField("organizer", e.target.value)}
                    />
                  </div>
                </div>
              </Card>
            </div>

            {/* Sidebar controls */}
            <div className="space-y-6">
              <Card className="p-6 space-y-5">
                <h3 className="font-semibold text-base border-b pb-3">Vreme & Datum održavanja</h3>

                <div className="space-y-2">
                  <Label htmlFor="startDate">Datum početka</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate || ""}
                    onChange={(e) => updateField("startDate", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="endDate">Datum završetka</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={formData.endDate || ""}
                    onChange={(e) => updateField("endDate", e.target.value)}
                  />
                </div>

                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="space-y-0.5">
                    <Label htmlFor="dateConfirmed" className="text-sm font-medium">
                      Potvrđen termin
                    </Label>
                    <p className="text-[11px] text-muted-foreground">Prikazuje oznaku "Potvrđeno".</p>
                  </div>
                  <Switch
                    id="dateConfirmed"
                    checked={formData.dateConfirmed ?? true}
                    onCheckedChange={(checked) => updateField("dateConfirmed", checked)}
                  />
                </div>
              </Card>

              <Card className="p-6 space-y-5">
                <h3 className="font-semibold text-base border-b pb-3">Promocija & Prikaz</h3>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="featured" className="text-sm font-medium">
                      Istaknuti Događaj
                    </Label>
                    <p className="text-[11px] text-muted-foreground">
                      Prikazuje se u Hero baneru na početnoj.
                    </p>
                  </div>
                  <Switch
                    id="featured"
                    checked={formData.featured ?? false}
                    onCheckedChange={(checked) => updateField("featured", checked)}
                  />
                </div>

                <div className="pt-3 border-t space-y-2">
                  <Label htmlFor="transStatus">Status Objavljivanja</Label>
                  <select
                    id="transStatus"
                    className={formInputClass}
                    value={formData._translationStatus || "DRAFT"}
                    onChange={(e) => updateField("_translationStatus", e.target.value)}
                  >
                    <option value="DRAFT">DRAFT (Nije vidljivo na sajtu)</option>
                    <option value="PUBLISHED">PUBLISHED (Javno objavljeno)</option>
                    <option value="ARCHIVED">ARCHIVED (Arhivirano)</option>
                  </select>
                </div>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Tab 2: SADRŽAJ & BLOKOVI */}
        <TabsContent value="content" className="space-y-6 mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card className="p-6 space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <div>
                    <h3 className="font-semibold text-base">Kratak opis (Excerpt)</h3>
                    <p className="text-xs text-muted-foreground">
                      Koristi se za sajamske kartice, uvod u tekst i meta description.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-muted-foreground">
                    {formData.excerpt?.length || 0} karaktera
                  </span>
                </div>
                <Textarea
                  id="excerpt"
                  rows={3}
                  value={getLocalized("excerpt")}
                  onChange={(e) => updateLocalized("excerpt", e.target.value)}
                  className="leading-relaxed"
                />
              </Card>

              <Card className="p-6 space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <div>
                    <h3 className="font-semibold text-base">Glavni Sadržaj (Blokovi Teksta)</h3>
                    <p className="text-xs text-muted-foreground">
                      Organizujte detaljan tekst sajma po paragrafima.
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={handleBlockAdd} className="gap-1.5">
                    <Plus className="h-4 w-4" /> Dodaj paragraf
                  </Button>
                </div>

                <div className="space-y-4">
                  {currentDescription?.map((block, index) => (
                    <div
                      key={index}
                      className="group p-3 border rounded-lg bg-card hover:border-primary/50 transition-colors space-y-2 relative"
                    >
                      <div className="flex items-center justify-between text-xs text-muted-foreground font-mono">
                        <span>Paragraf #{index + 1}</span>
                        <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            disabled={index === 0}
                            onClick={() => handleBlockMove(index, "up")}
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            disabled={index === (currentDescription?.length || 0) - 1}
                            onClick={() => handleBlockMove(index, "down")}
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-destructive"
                            onClick={() => handleBlockDelete(index)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>

                      <Textarea
                        value={block}
                        rows={4}
                        onChange={(e) => handleBlockChange(index, e.target.value)}
                        className="font-mono text-sm leading-relaxed"
                      />
                    </div>
                  ))}

                  {(!currentDescription || currentDescription.length === 0) && (
                    <div className="p-8 text-center border border-dashed rounded-lg text-muted-foreground text-sm">
                      Nema unetog sadržaja. Kliknite na "Dodaj paragraf" iznad.
                    </div>
                  )}
                </div>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="p-6 space-y-4">
                <h3 className="font-semibold text-base border-b pb-3">Status Jezika</h3>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  <span>Jezik: {lang === "sr" ? "Srpski (Latinica)" : "Engleski"}</span>
                </div>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Tab 3: PROGRAM & SATNICA */}
        <TabsContent value="program" className="space-y-6 mt-0">
          <Card className="p-6 space-y-6">
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <h3 className="font-semibold text-lg">Program & Satnica Manifestacije</h3>
                <p className="text-sm text-muted-foreground">
                  Definišite satnicu po danima i salama za posetioce.
                </p>
              </div>
              <Button onClick={handleProgramAdd} className="gap-2">
                <Plus className="h-4 w-4" />
                Dodaj novu aktivnost
              </Button>
            </div>

            <div className="space-y-4">
              {formData.program?.map((item, index) => (
                <div
                  key={index}
                  className="p-4 border rounded-xl bg-card space-y-4 shadow-sm hover:border-primary/40 transition-colors"
                >
                  <div className="flex items-center justify-between border-b pb-2">
                    <Badge variant="outline" className="font-mono text-xs">
                      Stavka #{index + 1}
                    </Badge>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        disabled={index === 0}
                        onClick={() => handleProgramMove(index, "up")}
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        disabled={index === (formData.program?.length || 0) - 1}
                        onClick={() => handleProgramMove(index, "down")}
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive"
                        onClick={() => handleProgramDelete(index)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    <div className="space-y-1">
                      <Label className="text-xs">Dan / Datum</Label>
                      <Input
                        placeholder="npr. Dan 1 (03. Septembar)"
                        value={item.day}
                        onChange={(e) => handleProgramChange(index, "day", e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Vreme</Label>
                      <Input
                        placeholder="npr. 11.00 - 12.30h"
                        value={item.time}
                        onChange={(e) => handleProgramChange(index, "time", e.target.value)}
                      />
                    </div>
                    <div className="space-y-1 md:col-span-2">
                      <Label className="text-xs">Naziv aktivnosti / Prezentacije</Label>
                      <Input
                        placeholder="Svečano otvaranje sajma"
                        value={item.title}
                        onChange={(e) => handleProgramChange(index, "title", e.target.value)}
                      />
                    </div>
                    <div className="space-y-1 md:col-span-3 lg:col-span-4">
                      <Label className="text-xs">Opis i Učesnici (opciono)</Label>
                      <Input
                        placeholder="Obraćanje gradonačelnika i direktora sajma..."
                        value={item.description || ""}
                        onChange={(e) => handleProgramChange(index, "description", e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              ))}

              {(!formData.program || formData.program.length === 0) && (
                <div className="p-12 text-center border border-dashed rounded-xl text-muted-foreground space-y-2">
                  <Calendar className="h-10 w-10 mx-auto text-muted-foreground/40" />
                  <p className="font-medium text-sm">Nema unetih aktivnosti u programu.</p>
                  <Button variant="outline" size="sm" onClick={handleProgramAdd} className="mt-2">
                    Dodaj prvu aktivnost
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </TabsContent>

        {/* Tab 4: MEDIJI & SLIKE */}
        <TabsContent value="media" className="space-y-6 mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6 space-y-4">
              <div className="border-b pb-3">
                <h3 className="font-semibold text-lg">Naslovna Fotografija (Cover Image)</h3>
                <p className="text-xs text-muted-foreground">
                  Glavna slika koja se prikazuje na karticama i u vrhu stranice događaja.
                </p>
              </div>

              {formData.image ? (
                <div className="space-y-4">
                  <div className="relative group rounded-xl overflow-hidden border aspect-video bg-muted">
                    <img
                      src={formData.image}
                      alt="Cover Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition-opacity">
                      <Button variant="secondary" size="sm" onClick={() => setIsMediaPickerOpen(true)}>
                        Zameni sliku
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => updateField("image", undefined)}
                      >
                        Ukloni
                      </Button>
                    </div>
                  </div>
                  <p className="text-xs font-mono text-muted-foreground truncate">
                    Putanja: {formData.image}
                  </p>
                </div>
              ) : (
                <div className="border-2 border-dashed rounded-xl p-10 text-center flex flex-col items-center justify-center gap-3 bg-muted/20">
                  <ImageIcon className="h-10 w-10 text-muted-foreground/40" />
                  <p className="text-sm text-muted-foreground">Nema izabrane naslovne slike.</p>
                  <Button
                    onClick={() => setIsMediaPickerOpen(true)}
                    variant="secondary"
                    className="gap-2"
                  >
                    <FolderOpen className="h-4 w-4" />
                    Izaberi iz MinIO Medijske Biblioteke
                  </Button>
                </div>
              )}
            </Card>

            <Card className="p-6 space-y-4">
              <div className="border-b pb-3">
                <h3 className="font-semibold text-lg">Prateći Dokumenti (PDF Prijave)</h3>
                <p className="text-xs text-muted-foreground">
                  Obrazac za prijavu izlagača, sajamski vodič ili spisak izlagača.
                </p>
              </div>

              <div className="p-8 border border-dashed rounded-xl text-center space-y-2 text-muted-foreground">
                <FileText className="h-10 w-10 mx-auto text-muted-foreground/40" />
                <p className="text-sm font-medium">Baza je spremna za PDF priloge.</p>
                <p className="text-xs">Uskoro dostupno direktno prilaganje kataloga u novoj verziji.</p>
              </div>
            </Card>
          </div>
        </TabsContent>

        {/* Tab 5: SEO & DRUŠTVENE MREŽE */}
        <TabsContent value="seo" className="space-y-6 mt-0">
          <SeoFormCard 
            seo={lang === "sr" ? formData.seo : (formData.translations?.en?.seo as SeoMetadata | undefined)} 
            onChange={(newSeo) => {
              if (lang === "sr") {
                updateField("seo", newSeo);
              } else {
                setFormData((prev) => ({
                  ...prev,
                  translations: {
                    ...prev.translations,
                    en: { ...(prev.translations?.en || {}), seo: newSeo as any },
                  },
                }));
                setIsDirty(true);
              }
            }} 
          />
          <SeoPreview
            title={getLocalized("title") || formData.title || ""}
            slug={formData.slug || ""}
            excerpt={getLocalized("excerpt") || formData.excerpt || ""}
            image={formData.image}
            category={formData.category}
          />
        </TabsContent>
      </Tabs>

      {/* Media Picker Modal */}
      <MediaPickerModal
        open={isMediaPickerOpen}
        onOpenChange={setIsMediaPickerOpen}
        onSelect={(url) => updateField("image", url)}
        title="Izaberite naslovnu sliku manifestacije"
      />

      {/* Live Preview Modal */}
      <EventLivePreviewModal
        open={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
        event={formData}
      />

      {/* Revision History Modal */}
      <RevisionHistoryModal
        open={isRevisionsOpen}
        onOpenChange={setIsRevisionsOpen}
        entityType="event"
        entityId={event.id}
        onRestore={(snapshot) => {
          setFormData(snapshot);
          setIsDirty(true);
        }}
      />
    </div>
  );
}
