import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { getExhibitorSettings, updateExhibitorSettings, ExhibitorSettingsWithTranslation } from "@/lib/api/exhibitorSettings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Save, Plus, Trash2 } from "lucide-react";
import { LanguageSelector, SupportedLanguage } from "@/components/admin/i18n/LanguageSelector";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

export const Route = createFileRoute("/admin/exhibitors/settings")({
  component: AdminExhibitorsSettings,
});

const formSchema = z.object({
  meta_title: z.string().min(1, "Ovo polje je obavezno"),
  meta_description: z.string().min(1, "Ovo polje je obavezno"),
  success_title: z.string().min(1, "Ovo polje je obavezno"),
  success_message: z.string().min(1, "Ovo polje je obavezno"),
  form_legend_company: z.string().min(1, "Ovo polje je obavezno"),
  form_legend_space: z.string().min(1, "Ovo polje je obavezno"),
  consent_text: z.string().min(1, "Ovo polje je obavezno"),
  submit_button_text: z.string().min(1, "Ovo polje je obavezno"),
  sidebar_service_title: z.string().min(1, "Ovo polje je obavezno"),
  sidebar_phone: z.string().min(1, "Ovo polje je obavezno"),
  sidebar_email: z.string().min(1, "Ovo polje je obavezno"),
  sidebar_hours: z.string().min(1, "Ovo polje je obavezno"),
  sidebar_pre_title: z.string().min(1, "Ovo polje je obavezno"),
  sidebar_pre_notes: z.string().min(1, "Ovo polje je obavezno"),
  space_types: z.array(
    z.object({
      value: z.string().min(1, "Opcija ne može biti prazna"),
    })
  ).min(1, "Mora postojati bar jedan tip prostora"),
});

type FormValues = z.infer<typeof formSchema>;

function AdminExhibitorsSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lang, setLang] = useState<SupportedLanguage>("sr-Latn");
  const [settings, setSettings] = useState<ExhibitorSettingsWithTranslation | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      meta_title: "",
      meta_description: "",
      success_title: "",
      success_message: "",
      form_legend_company: "",
      form_legend_space: "",
      consent_text: "",
      submit_button_text: "",
      sidebar_service_title: "",
      sidebar_phone: "",
      sidebar_email: "",
      sidebar_hours: "",
      sidebar_pre_title: "",
      sidebar_pre_notes: "",
      space_types: [{ value: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "space_types",
  });

  const fetchSettings = async () => {
    setLoading(true);
    const data = await getExhibitorSettings(lang);
    if (data) {
      setSettings(data);
      if (data.translation) {
        form.reset({
          meta_title: data.translation.meta_title || "",
          meta_description: data.translation.meta_description || "",
          success_title: data.translation.success_title || "",
          success_message: data.translation.success_message || "",
          form_legend_company: data.translation.form_legend_company || "",
          form_legend_space: data.translation.form_legend_space || "",
          consent_text: data.translation.consent_text || "",
          submit_button_text: data.translation.submit_button_text || "",
          sidebar_service_title: data.translation.sidebar_service_title || "",
          sidebar_phone: data.translation.sidebar_phone || "",
          sidebar_email: data.translation.sidebar_email || "",
          sidebar_hours: data.translation.sidebar_hours || "",
          sidebar_pre_title: data.translation.sidebar_pre_title || "",
          sidebar_pre_notes: data.translation.sidebar_pre_notes || "",
          space_types: (data.translation.space_types || []).map(st => ({ value: st })),
        });
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSettings();
  }, [lang]);

  const onSubmit = async (values: FormValues) => {
    setSaving(true);
    const { error } = await updateExhibitorSettings(
      settings?.id || null,
      {
        language_code: lang,
        meta_title: values.meta_title,
        meta_description: values.meta_description,
        success_title: values.success_title,
        success_message: values.success_message,
        form_legend_company: values.form_legend_company,
        form_legend_space: values.form_legend_space,
        consent_text: values.consent_text,
        submit_button_text: values.submit_button_text,
        sidebar_service_title: values.sidebar_service_title,
        sidebar_phone: values.sidebar_phone,
        sidebar_email: values.sidebar_email,
        sidebar_hours: values.sidebar_hours,
        sidebar_pre_title: values.sidebar_pre_title,
        sidebar_pre_notes: values.sidebar_pre_notes,
        space_types: values.space_types.map(st => st.value),
      }
    );

    if (error) {
      toast.error("Greška pri čuvanju podešavanja.");
    } else {
      toast.success("Podešavanja su uspešno sačuvana.");
      fetchSettings();
    }
    setSaving(false);
  };

  if (loading && !settings) {
    return <div className="p-8">Učitavanje...</div>;
  }

  return (
    <div className="p-8 pb-32">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-semibold tracking-tight">Podešavanja Prijave</h1>
          <p className="text-muted-foreground mt-1">Upravljajte sadržajem stranice za prijavu izlagača.</p>
        </div>
        <div className="flex items-center gap-4">
          <LanguageSelector currentLanguage={lang} onLanguageChange={setLang} />
          <Button onClick={form.handleSubmit(onSubmit)} disabled={saving}>
            <Save className="w-4 h-4 mr-2" />
            {saving ? "Čuvanje..." : "Sačuvaj izmene"}
          </Button>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle>Meta i Osnovno ({lang})</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="meta_title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Naslov Stranice (Title)</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="meta_description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Opis (Meta Description)</FormLabel>
                        <FormControl>
                          <Textarea {...field} rows={3} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Poruka nakon slanja</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="success_title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Naslov (uspešno)</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="success_message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Poruka (uspešno)</FormLabel>
                        <FormControl>
                          <Textarea {...field} rows={3} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Tipovi Prostora</CardTitle>
                  <CardDescription>Opcije koje se pojavljuju u dropdown meniju za "Tip prostora".</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {fields.map((field, index) => (
                    <div key={field.id} className="flex gap-2 items-center">
                      <FormField
                        control={form.control}
                        name={`space_types.${index}.value`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <Input {...field} placeholder={`Opcija ${index + 1}`} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:bg-destructive/10"
                        onClick={() => remove(index)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full mt-2"
                    onClick={() => append({ value: "" })}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Dodaj opciju
                  </Button>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle>Forma - Tekstovi</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="form_legend_company"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Naslov (Podaci o izlagaču)</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="form_legend_space"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Naslov (Izlagački prostor)</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="consent_text"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tekst za saglasnost</FormLabel>
                        <FormControl>
                          <Textarea {...field} rows={2} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="submit_button_text"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tekst dugmeta (Pošaljite prijavu)</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Bočni panel (Služba za izlagače)</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="sidebar_service_title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Naslov Službe</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="sidebar_phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Telefon</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="sidebar_email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>E-mail</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="sidebar_hours"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Radno vreme</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Bočni panel (Pre prijave)</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="sidebar_pre_title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Naslov (Pre prijave)</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="sidebar_pre_notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Napomene (odvojite svaki red novim redom - Enter)</FormLabel>
                        <FormControl>
                          <Textarea {...field} rows={4} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}
