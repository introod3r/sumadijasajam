import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Building2, Save, X, Trash2, Globe, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface ExhibitorDbData {
  id?: string;
  name: string;
  website_url?: string | null;
  description?: string | null;
  status?: "DRAFT" | "PUBLISHED" | "ARCHIVED";
}

interface ExhibitorFormProps {
  initialData?: ExhibitorDbData;
  isNew?: boolean;
}

export function ExhibitorForm({ initialData, isNew }: ExhibitorFormProps) {
  const navigate = useNavigate();
  const [name, setName] = useState(initialData?.name || "");
  const [websiteUrl, setWebsiteUrl] = useState(initialData?.website_url || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED" | "ARCHIVED">(
    initialData?.status || "DRAFT"
  );
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Unesite naziv kompanije.");
      return;
    }

    setSaving(true);
    try {
      if (isNew || !initialData?.id) {
        const { data: created, error } = await supabase
          .from("exhibitors")
          .insert({
            name: name.trim(),
            website_url: websiteUrl.trim() || null,
          })
          .select("id")
          .single();

        if (error || !created) {
          throw new Error(error?.message || "Greška pri kreiranju izlagača.");
        }

        const { error: transErr } = await supabase.from("exhibitor_translations").insert({
          exhibitor_id: created.id,
          language_code: "sr-Latn",
          description: description.trim() || null,
          status,
        });
        if (transErr) throw new Error(transErr.message);

        toast.success("Izlagač je uspešno dodat u bazu.");
      } else {
        const { error } = await supabase
          .from("exhibitors")
          .update({
            name: name.trim(),
            website_url: websiteUrl.trim() || null,
          })
          .eq("id", initialData.id);
        if (error) throw new Error(error.message);

        const { data: existingTrans } = await supabase
          .from("exhibitor_translations")
          .select("id")
          .eq("exhibitor_id", initialData.id)
          .eq("language_code", "sr-Latn")
          .maybeSingle();

        if (existingTrans) {
          const { error: updErr } = await supabase
            .from("exhibitor_translations")
            .update({ description: description.trim() || null, status })
            .eq("id", existingTrans.id);
          if (updErr) throw new Error(updErr.message);
        } else {
          const { error: insErr } = await supabase.from("exhibitor_translations").insert({
            exhibitor_id: initialData.id,
            language_code: "sr-Latn",
            description: description.trim() || null,
            status,
          });
          if (insErr) throw new Error(insErr.message);
        }

        toast.success("Podaci o izlagaču su sačuvani.");
      }
      navigate({ to: "/admin/exhibitors" });
    } catch (err: any) {
      toast.error("Greška: " + (err?.message || "RLS ograničava upis u exhibitors tabelu."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!initialData?.id) return;
    if (!confirm("Da li ste sigurni da želite trajno da obrišete ovog izlagača?")) return;
    setDeleting(true);
    const { error } = await supabase.from("exhibitors").delete().eq("id", initialData.id);
    setDeleting(false);
    if (error) {
      toast.error("Greška pri brisanju: " + error.message);
      return;
    }
    toast.success("Izlagač je obrisan.");
    navigate({ to: "/admin/exhibitors" });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            {isNew ? "Novi izlagač" : "Izmena izlagača"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {isNew
              ? "Popunite detalje o kompaniji u Supabase tabeli exhibitors."
              : "Ažurirajte podatke za odabranu kompaniju."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" type="button" asChild>
            <Link to="/admin/exhibitors">
              <X className="mr-2 h-4 w-4" />
              Odustani
            </Link>
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Sačuvaj izmene
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Building2 className="w-5 h-5" />
                Osnovni podaci
              </CardTitle>
              <CardDescription>Javni podaci o kompaniji i delatnosti.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Naziv kompanije</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Npr. AgroOprema DOO"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="description">Kratak opis</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Delatnost kompanije, proizvodi i usluge..."
                  className="min-h-[120px]"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="website" className="flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" /> Website adresa
                </Label>
                <Input
                  id="website"
                  type="url"
                  placeholder="https://"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="status">Status objave</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as any)}>
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DRAFT">Nacrt (DRAFT)</SelectItem>
                    <SelectItem value="PUBLISHED">Objavljen (PUBLISHED)</SelectItem>
                    <SelectItem value="ARCHIVED">Arhiviran (ARCHIVED)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {!isNew && initialData?.id && (
            <Card className="border-destructive/20 bg-destructive/5">
              <CardHeader>
                <CardTitle className="text-lg text-destructive">Opasna zona</CardTitle>
                <CardDescription>Trajno brisanje zapisa iz baze.</CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  variant="destructive"
                  className="w-full"
                  type="button"
                  disabled={deleting}
                  onClick={handleDelete}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  {deleting ? "Brisanje..." : "Obriši izlagača"}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </form>
  );
}
