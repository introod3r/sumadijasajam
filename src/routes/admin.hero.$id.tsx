import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ArrowLeft, Save, AlertTriangle, CalendarSync, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getAdminHeroById, updateAdminHero, HeroCampaignWithTranslation, CmsHeroCampaignTranslation } from "@/lib/api/hero";
import { getEvents } from "@/lib/api/events";
import type { FairEvent } from "@/data/types";
import { CATEGORY_LABELS, longDateRange } from "@/lib/format";
import { LanguageSelector, SupportedLanguage } from "@/components/admin/i18n/LanguageSelector";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import { getFullMediaUrl } from "@/lib/api/storage";

const formSchema = z.object({
  title: z.string().min(1, "Naslov je obavezan"),
  subtitle: z.string().optional(),
  badge: z.string().optional(),
  description: z.string().optional(),
  primary_button_text: z.string().optional(),
  primary_button_link: z.string().optional(),
  secondary_button_text: z.string().optional(),
  secondary_button_link: z.string().optional(),
  fact_1_label: z.string().optional(),
  fact_1_value: z.string().optional(),
  fact_2_label: z.string().optional(),
  fact_2_value: z.string().optional(),
  fact_3_label: z.string().optional(),
  fact_3_value: z.string().optional(),
  fact_4_label: z.string().optional(),
  fact_4_value: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export const Route = createFileRoute("/admin/hero/$id")({
  component: AdminHeroEdit,
});

function AdminHeroEdit() {
  const { id } = Route.useParams();
  const router = useRouter();
  const [lang, setLang] = useState<SupportedLanguage>("sr");
  const dbLang = lang === "sr" ? "sr-Latn" : "en";
  const [campaign, setCampaign] = useState<HeroCampaignWithTranslation | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Media & Calendar auto-sync handling
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [imageId, setImageId] = useState<string | null>(null);
  const [autoFromCalendar, setAutoFromCalendar] = useState<boolean>(false);
  const [nextEvent, setNextEvent] = useState<FairEvent | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      subtitle: "",
      badge: "",
      description: "",
      primary_button_text: "",
      primary_button_link: "",
      secondary_button_text: "",
      secondary_button_link: "",
      fact_1_label: "", fact_1_value: "",
      fact_2_label: "", fact_2_value: "",
      fact_3_label: "", fact_3_value: "",
      fact_4_label: "", fact_4_value: "",
    },
  });

  const fetchCampaign = async () => {
    setLoading(true);
    const data = await getAdminHeroById(id, dbLang);
    if (data) {
      setCampaign(data);
      setImageId(data.image_id);
      setAutoFromCalendar(Boolean(data.auto_from_calendar));
      if (data.translation) {
        form.reset({
          title: data.translation.title || "",
          subtitle: data.translation.subtitle || "",
          badge: data.translation.badge || "",
          description: data.translation.description || "",
          primary_button_text: data.translation.primary_button_text || "",
          primary_button_link: data.translation.primary_button_link || "",
          secondary_button_text: data.translation.secondary_button_text || "",
          secondary_button_link: data.translation.secondary_button_link || "",
          fact_1_label: data.translation.fact_1_label || "", fact_1_value: data.translation.fact_1_value || "",
          fact_2_label: data.translation.fact_2_label || "", fact_2_value: data.translation.fact_2_value || "",
          fact_3_label: data.translation.fact_3_label || "", fact_3_value: data.translation.fact_3_value || "",
          fact_4_label: data.translation.fact_4_label || "", fact_4_value: data.translation.fact_4_value || "",
        });
      }
    } else {
      toast.error("Kampanja nije pronađena.");
      router.navigate({ to: "/admin/hero" });
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCampaign();
  }, [id, lang]);

  useEffect(() => {
    getEvents("sr-Latn").then((all) => {
      const todayStr = new Date().toISOString().split("T")[0]!;
      const upcoming = all.filter((e) => e.status !== "zavrsen" && e.endDate >= todayStr);
      setNextEvent(upcoming[0] || all[0] || null);
    });
  }, []);

  const handlePullFromCalendar = () => {
    if (!nextEvent) {
      toast.error("Nema predstojećih manifestacija u kalendaru.");
      return;
    }
    const vals = form.getValues();
    form.reset({
      ...vals,
      badge: vals.badge || (nextEvent.status === "u-toku" ? "U TOKU" : "SLEDEĆA MANIFESTACIJA"),
      subtitle: CATEGORY_LABELS[nextEvent.category] || vals.subtitle,
      title: nextEvent.title,
      description: nextEvent.excerpt,
      primary_button_text: vals.primary_button_text || "Postanite izlagač",
      primary_button_link: vals.primary_button_link || "/izlagaci/prijava",
      secondary_button_text: vals.secondary_button_text || "Detalji manifestacije",
      secondary_button_link: `/dogadjaji/${nextEvent.slug}`,
      fact_1_label: "Termin",
      fact_1_value: nextEvent.dateConfirmed
        ? longDateRange(nextEvent.startDate, nextEvent.endDate)
        : "Termin u najavi",
      fact_2_label: "Prostor",
      fact_2_value: nextEvent.hall || "Hala Šumadija sajma",
      fact_3_label: "Lokacija",
      fact_3_value: nextEvent.location || "Šumadija sajam, Kragujevac",
      fact_4_label: "Organizator",
      fact_4_value: nextEvent.organizer || "Šumadija sajam",
    });
    if (nextEvent.image) {
      setImageId(nextEvent.image);
    }
    toast.success(`Učitani podaci za "${nextEvent.title}"! Kliknite Sačuvaj da primenite.`);
  };

  const onSubmit = async (values: FormValues) => {
    setSaving(true);
    const { error } = await updateAdminHero(
      id,
      { image_id: imageId, auto_from_calendar: autoFromCalendar }, // Core data
      {
        language_code: dbLang,
        ...values
      } as Partial<CmsHeroCampaignTranslation>
    );

    if (error) {
      toast.error("Greška pri čuvanju kampanje: " + error.message);
    } else {
      toast.success("Kampanja je uspešno sačuvana.");
      fetchCampaign(); // refresh to get latest state
    }
    setSaving(false);
  };

  const handleMediaSelect = (url: string) => {
    if (url) {
      setImageId(url);
    }
  };

  if (loading && !campaign) {
    return <div className="p-8">Učitavanje...</div>;
  }

  return (
    <div className="p-8 pb-32">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost" size="icon">
            <Link to="/admin/hero">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-display font-semibold tracking-tight">Izmena Hero Kampanje</h1>
            <p className="text-muted-foreground mt-1">Uredite sadržaj i izgled hero sekcije.</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <LanguageSelector currentLanguage={lang} onLanguageChange={setLang} />
          <Button onClick={form.handleSubmit(onSubmit)} disabled={saving}>
            <Save className="mr-2 h-4 w-4" />
            {saving ? "Čuvanje..." : "Sačuvaj"}
          </Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          {/* Calendar Auto-Sync Control Card */}
          <Card className={autoFromCalendar ? "border-emerald-500/40 bg-emerald-500/[0.03]" : ""}>
            <CardHeader className="pb-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <CalendarSync className="h-4 w-4 text-emerald-600" />
                    Automatsko praćenje kalendara sajmova
                    {autoFromCalendar && (
                      <Badge className="bg-emerald-600 text-white text-[10px]">AKTIVNO</Badge>
                    )}
                  </CardTitle>
                  <CardDescription>
                    Kada je uključeno, naslov, opis, fotografija, termin, hala i link ka detaljima se automatski preuzimaju od sledeće predstojeće manifestacije. Bedž i dugmad ostaju po vašem izboru.
                  </CardDescription>
                </div>
                <Switch
                  checked={autoFromCalendar}
                  onCheckedChange={setAutoFromCalendar}
                  aria-label="Automatski prati sledeću manifestaciju"
                />
              </div>
            </CardHeader>
            {nextEvent && (
              <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t pt-4">
                <div className="text-xs text-muted-foreground">
                  Naredna manifestacija u kalendaru:{" "}
                  <strong className="text-foreground">{nextEvent.title}</strong>{" "}
                  ({longDateRange(nextEvent.startDate, nextEvent.endDate)})
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handlePullFromCalendar}
                  className="gap-1.5 shrink-0"
                >
                  <Sparkles className="h-3.5 w-3.5 text-accent" />
                  Popuni polja iz sledeće manifestacije
                </Button>
              </CardContent>
            )}
          </Card>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              <Card>
                <CardHeader>
                  <CardTitle>Glavni sadržaj ({lang})</CardTitle>
                  <CardDescription>Naslov, podnaslov i kratak opis kampanje.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-6 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="badge"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Značka (Badge)</FormLabel>
                          <FormControl>
                            <Input placeholder="npr. SLEDEĆA MANIFESTACIJA" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="subtitle"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Kategorija / Podnaslov</FormLabel>
                          <FormControl>
                            <Input placeholder="npr. POLJOPRIVREDA" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Naslov (H1)</FormLabel>
                        <FormControl>
                          <Input placeholder="Unesite naslov..." className="text-lg font-medium" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Opis (Excerpt)</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Kratak opis ispod naslova..." className="min-h-[100px]" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Akciona Dugmad</CardTitle>
                  <CardDescription>Definišite pozive na akciju (CTA).</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-4 border p-4 rounded-lg">
                      <h4 className="font-semibold text-sm">Primarno dugme</h4>
                      <FormField
                        control={form.control}
                        name="primary_button_text"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Tekst</FormLabel>
                            <FormControl>
                              <Input placeholder="npr. Postanite izlagač" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="primary_button_link"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Link / Putanja</FormLabel>
                            <FormControl>
                              <Input placeholder="npr. /izlagaci/prijava" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="space-y-4 border p-4 rounded-lg">
                      <h4 className="font-semibold text-sm">Sekundarno dugme</h4>
                      <FormField
                        control={form.control}
                        name="secondary_button_text"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Tekst</FormLabel>
                            <FormControl>
                              <Input placeholder="npr. Program manifestacije" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="secondary_button_link"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Link / Putanja</FormLabel>
                            <FormControl>
                              <Input placeholder="npr. /dogadjaji/moj-sajam" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Info Traka (Ledge)</CardTitle>
                  <CardDescription>Do 4 ključne informacije koje se prikazuju u traci ispod hero sekcije.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name={`fact_${i}_label` as any}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Info {i} - Oznaka</FormLabel>
                            <FormControl>
                              <Input placeholder="npr. Termin" {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`fact_${i}_value` as any}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Info {i} - Vrednost</FormLabel>
                            <FormControl>
                              <Input placeholder="npr. 3-6. septembar" {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                  ))}
                </CardContent>
              </Card>

            </form>
          </Form>
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Fotografija</CardTitle>
              <CardDescription>Hero pozadinska fotografija. Primenjuje se na sve jezike.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert variant="default" className="bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Važna napomena!</AlertTitle>
                <AlertDescription>
                  Za najbolji vizuelni utisak, slika mora biti u rezoluciji <strong>1920x1080px</strong> (proporcija 16:9). 
                  Manje slike mogu biti mutne na velikim ekranima.
                </AlertDescription>
              </Alert>
              
              {imageId ? (
                <div className="relative aspect-video rounded-md overflow-hidden border">
                  <img src={getFullMediaUrl(imageId)} alt="Hero background" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="relative aspect-video rounded-md border border-dashed flex items-center justify-center bg-muted/50">
                  <span className="text-sm text-muted-foreground">Nema slike</span>
                </div>
              )}
              
              <Button type="button" variant="outline" className="w-full" onClick={() => setMediaPickerOpen(true)}>
                {imageId ? "Promeni sliku" : "Izaberi sliku"}
              </Button>
              {imageId && (
                <Button type="button" variant="ghost" className="w-full text-destructive hover:text-destructive" onClick={() => setImageId(null)}>
                  Ukloni sliku
                </Button>
              )}
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Status Kampanje</CardTitle>
            </CardHeader>
            <CardContent>
              {campaign?.is_active ? (
                 <div className="flex items-center gap-2 text-green-600 font-medium">
                   <div className="h-2 w-2 rounded-full bg-green-500"></div>
                   Aktivna na naslovnoj strani
                 </div>
              ) : (
                <div className="text-sm text-muted-foreground">
                  Ova kampanja trenutno nije aktivna. Možete je aktivirati sa liste svih kampanja.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <MediaPickerModal
        open={mediaPickerOpen}
        onOpenChange={setMediaPickerOpen}
        onSelect={handleMediaSelect}
      />
    </div>
  );
}
