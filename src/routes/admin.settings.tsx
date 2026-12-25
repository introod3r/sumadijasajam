import { createFileRoute, Link } from "@tanstack/react-router";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Save, Globe, Code, Shield, Share2, Download, CheckCircle2, Palette, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import {
  DEFAULT_ADMIN_SETTINGS,
  GlobalAdminSettings,
  getAdminSettings,
  saveAdminSettings,
} from "@/lib/theme/themeService";
import { logAuditEvent } from "@/lib/api/audit";

const ADMIN_SETTINGS_STORAGE_KEY = "sumadija_admin_settings_v1";

export const Route = createFileRoute("/admin/settings")({
  component: AdminSettings,
});

function AdminSettings() {
  const [isSaving, setIsSaving] = useState(false);
  const [isSyncedToDb, setIsSyncedToDb] = useState<boolean | null>(null);
  const [form, setForm] = useState<GlobalAdminSettings>(DEFAULT_ADMIN_SETTINGS);

  useEffect(() => {
    let mounted = true;
    getAdminSettings().then(({ settings, fromDb }) => {
      if (mounted) {
        setForm(settings);
        setIsSyncedToDb(fromDb);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const updateField = <K extends keyof GlobalAdminSettings>(key: K, value: GlobalAdminSettings[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const { syncedToDb, error } = await saveAdminSettings(form);
      setIsSyncedToDb(syncedToDb);
      await logAuditEvent({
        action: "UPDATE",
        entity_type: "theme",
        entity_name: "Opšta podešavanja sajta",
        details: { syncedToDb, siteName: form.siteName },
      });
      if (syncedToDb) {
        toast.success("Podešavanja su sačuvana u Supabase bazi.");
      } else {
        toast.warning("Sačuvano lokalno (Supabase nije dostupan): " + (error?.message || ""));
      }
    } catch {
      toast.error("Greška pri čuvanju podešavanja.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportBackup = () => {
    const backupData = {
      version: "1.1",
      exportedAt: new Date().toISOString(),
      adminSettings: localStorage.getItem(ADMIN_SETTINGS_STORAGE_KEY),
      theme: localStorage.getItem("sumadija_theme_settings_v1"),
      pageCategories: localStorage.getItem("cms_page_categories"),
      eventCategories: localStorage.getItem("cms_event_categories"),
      newsCategories: localStorage.getItem("cms_news_categories"),
      heroCategories: localStorage.getItem("cms_hero_categories"),
      partnerCategories: localStorage.getItem("cms_partner_categories"),
      galleryCategories: localStorage.getItem("cms_gallery_categories"),
      auditLogs: localStorage.getItem("cms_audit_logs"),
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sumadija_sajam_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Backup uspešno preuzet!");
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-semibold tracking-tight">Podešavanja</h1>
          <p className="text-muted-foreground mt-1">
            Globalna podešavanja sistema, metapodataka i integracija.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={handleExportBackup} className="gap-2">
            <Download className="h-4 w-4 text-accent" />
            <span>Preuzmi Backup (JSON)</span>
          </Button>
          <Button onClick={handleSave} disabled={isSaving} className="gap-2 shadow-sm">
            <Save className="h-4 w-4" />
            {isSaving ? "Čuvanje..." : "Sačuvaj sve promene"}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-3 text-xs">
        <div className="flex items-start gap-2.5 text-muted-foreground">
          {isSyncedToDb ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          )}
          <span>
            {isSyncedToDb
              ? "Podešavanja su sinhronizovana sa Supabase tabelom site_settings (naziv sajta se automatski usklađuje sa brendingom teme)."
              : "Trenutno se učitava lokalna kopija dok Supabase site_settings nije dostupan."}
          </span>
        </div>
        <Button variant="outline" size="sm" asChild className="h-8 gap-1.5 text-xs shrink-0">
          <Link to="/admin/theme">
            <Palette className="h-3.5 w-3.5" />
            Vizuelni izgled i boje
          </Link>
        </Button>
      </div>

      <Tabs defaultValue="general" className="w-full space-y-6">
        <TabsList className="bg-surface border w-full justify-start h-12 p-1 gap-1 overflow-x-auto rounded-xl">
          <TabsTrigger value="general" className="gap-2 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <Globe className="h-4 w-4" />
            Opšta podešavanja
          </TabsTrigger>
          <TabsTrigger value="seo" className="gap-2 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <Code className="h-4 w-4" />
            SEO & Skripte
          </TabsTrigger>
          <TabsTrigger value="integrations" className="gap-2 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <Share2 className="h-4 w-4" />
            Integracije & Webhook
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-2 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <Shield className="h-4 w-4" />
            Bezbednost & Održavanje
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <Card className="shadow-sm">
            <CardHeader className="border-b bg-surface/30">
              <CardTitle>Osnovne informacije</CardTitle>
              <CardDescription>
                Glavni podaci koji se prikazuju na sajtu (kontakt, radno vreme).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="siteName">Naziv Institucije</Label>
                  <Input id="siteName" value={form.siteName} onChange={(e) => updateField("siteName", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactEmail">Glavni Email</Label>
                  <Input id="contactEmail" type="email" value={form.contactEmail} onChange={(e) => updateField("contactEmail", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactPhone">Kontakt Telefon</Label>
                  <Input id="contactPhone" value={form.contactPhone} onChange={(e) => updateField("contactPhone", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Adresa</Label>
                  <Input id="address" value={form.address} onChange={(e) => updateField("address", e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="workingHours">Radno vreme</Label>
                <Input id="workingHours" value={form.workingHours} onChange={(e) => updateField("workingHours", e.target.value)} />
              </div>

              <div className="pt-4 border-t">
                <h4 className="text-sm font-bold text-foreground mb-4">Pravni i bankarski podaci</h4>
                <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="pib">PIB</Label>
                    <Input id="pib" value={form.pib} onChange={(e) => updateField("pib", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="mb">Matični broj (MB)</Label>
                    <Input id="mb" value={form.mb} onChange={(e) => updateField("mb", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="delatnost">Šifra delatnosti</Label>
                    <Input id="delatnost" value={form.delatnost} onChange={(e) => updateField("delatnost", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="racun">Tekući račun</Label>
                    <Input id="racun" value={form.racun} onChange={(e) => updateField("racun", e.target.value)} />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="seo" className="space-y-6">
          <Card className="shadow-sm">
            <CardHeader className="border-b bg-surface/30">
              <CardTitle>SEO Metapodaci i Analitika</CardTitle>
              <CardDescription>
                Postavke za pretraživače i integracija kodova za praćenje.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="space-y-2">
                <Label htmlFor="metaDesc">Globalni Meta Opis</Label>
                <Textarea 
                  id="metaDesc" 
                  value={form.metaDesc}
                  onChange={(e) => updateField("metaDesc", e.target.value)}
                  rows={3}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="gaCode">Google Analytics ID (G-XXXXX)</Label>
                <Input id="gaCode" placeholder="npr. G-1234567890" value={form.gaCode} onChange={(e) => updateField("gaCode", e.target.value)} />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="pixelCode">Facebook Pixel ID</Label>
                <Input id="pixelCode" placeholder="npr. 123456789012345" value={form.pixelCode} onChange={(e) => updateField("pixelCode", e.target.value)} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integrations" className="space-y-6">
          <Card className="shadow-sm">
            <CardHeader className="border-b bg-surface/30">
              <CardTitle>Webhook Obaveštenja & Automatizacija</CardTitle>
              <CardDescription>
                Automatsko slanje notifikacija na Discord, Slack ili eksterni API kada se objavi novi događaj, vest ili stigne prijava izlagača.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="space-y-2">
                <Label htmlFor="webhookUrl">Discord / Slack / Custom Webhook URL</Label>
                <div className="flex gap-2">
                  <Input 
                    id="webhookUrl" 
                    placeholder="https://discord.com/api/webhooks/..." 
                    value={form.webhookUrl}
                    onChange={(e) => updateField("webhookUrl", e.target.value)}
                  />
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => toast.info("Test webhook slanje nije povezano sa backend serverom.")}
                  >
                    Testiraj
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Sistem će automatski emitovati JSON payload sa detaljima objavljenog događaja.
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t">
                <Label className="text-sm font-semibold">Događaji koji pokreću Webhook:</Label>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="flex items-center gap-2 p-3 rounded border bg-card text-xs">
                    <input type="checkbox" defaultChecked className="accent-primary" />
                    <span>Nova prijava izlagača</span>
                  </div>
                  <div className="flex items-center gap-2 p-3 rounded border bg-card text-xs">
                    <input type="checkbox" defaultChecked className="accent-primary" />
                    <span>Objavljen novi sajam / događaj</span>
                  </div>
                  <div className="flex items-center gap-2 p-3 rounded border bg-card text-xs">
                    <input type="checkbox" defaultChecked className="accent-primary" />
                    <span>Objavljena nova vest</span>
                  </div>
                  <div className="flex items-center gap-2 p-3 rounded border bg-card text-xs">
                    <input type="checkbox" defaultChecked className="accent-primary" />
                    <span>Nova kontakt poruka</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card className="shadow-sm">
            <CardHeader className="border-b bg-surface/30">
              <CardTitle>Bezbednost i Održavanje</CardTitle>
              <CardDescription>
                Podešavanja restrikcija pristupa sajtu.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="flex items-center justify-between rounded-lg border p-4 bg-background">
                <div className="space-y-0.5">
                  <Label className="text-base">Maintenance Mode</Label>
                  <p className="text-sm text-muted-foreground">
                    Zatvara sajt za javnost dok su radovi u toku. Prikazuje se obaveštenje.
                  </p>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={form.maintenanceMode}
                    onChange={(e) => updateField("maintenanceMode", e.target.checked)}
                    className="w-5 h-5 accent-accent"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
