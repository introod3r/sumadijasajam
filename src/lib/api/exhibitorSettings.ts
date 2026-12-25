import { supabase } from "@/integrations/supabase/client";

export interface ExhibitorSettings {
  id: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ExhibitorSettingsTranslation {
  id: string;
  settings_id: string;
  language_code: string;
  
  meta_title: string;
  meta_description: string;
  
  success_title: string;
  success_message: string;
  
  form_legend_company: string;
  form_legend_space: string;
  consent_text: string;
  submit_button_text: string;
  
  sidebar_service_title: string;
  sidebar_phone: string;
  sidebar_email: string;
  sidebar_hours: string;
  
  sidebar_pre_title: string;
  sidebar_pre_notes: string;
  
  space_types: string[];
}

export type ExhibitorSettingsWithTranslation = ExhibitorSettings & {
  translation: ExhibitorSettingsTranslation | null;
};

// Default empty translation for fallback
const DEFAULT_TRANSLATION: Partial<ExhibitorSettingsTranslation> = {
  meta_title: "Prijava za učešće — Šumadija sajam Kragujevac",
  meta_description: "Elektronska prijava izlagača za manifestacije Šumadija sajma — izbor manifestacije, tipa i površine izlagačkog prostora.",
  success_title: "Prijava je poslata",
  success_message: "Hvala na interesovanju. Služba za izlagače kontaktiraće vas u roku od dva radna dana radi potvrde termina i rasporeda izlagačkog prostora.",
  form_legend_company: "Podaci o izlagaču",
  form_legend_space: "Izlagački prostor",
  consent_text: "Saglasan/na sam da Šumadija sajam obrađuje unete podatke u svrhu prijave za učešće na manifestaciji.",
  submit_button_text: "Pošaljite prijavu",
  sidebar_service_title: "Služba za izlagače",
  sidebar_phone: "+381 34 503 500",
  sidebar_email: "info@sumadijasajam.rs",
  sidebar_hours: "Ponedeljak – petak, 08.00 – 16.00",
  sidebar_pre_title: "Pre prijave",
  sidebar_pre_notes: "Prijave se primaju do popune kapaciteta, najkasnije 30 dana pre početka.\nTehnički uslovi izlaganja sadrže dozvoljene visine, priključke i termine montaže.",
  space_types: [
    "Zatvoreni prostor — Hala A",
    "Zatvoreni prostor — Hala B",
    "Otvoreni izlagački prostor",
    "Kongresna sala / prezentacija"
  ]
};

export async function getExhibitorSettings(languageCode: string = "sr-Latn"): Promise<ExhibitorSettingsWithTranslation | null> {
  const { data: settings, error } = await supabase
    .from("exhibitor_settings")
    .select(`
      *,
      translations:exhibitor_settings_translations(*)
    `)
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();

  if (error && error.code !== 'PGRST116') { // PGRST116 means zero rows found
    console.error("Error fetching exhibitor settings:", error);
    return null;
  }

  if (!settings) {
    return null;
  }

  let translation = settings.translations?.find((t: any) => t.language_code === languageCode);
  
  if (!translation) {
    translation = {
      settings_id: settings.id,
      language_code: languageCode,
      ...DEFAULT_TRANSLATION
    };
  }

  return {
    id: settings.id,
    is_active: settings.is_active,
    created_at: settings.created_at,
    updated_at: settings.updated_at,
    translation: translation,
  };
}

// Update or create settings and translation
export async function updateExhibitorSettings(
  id: string | null,
  translationData: Partial<ExhibitorSettingsTranslation>
) {
  let settingsId = id;
  
  // 1. Create active setting if it doesn't exist
  if (!settingsId) {
    const { data: newSettings, error: insertError } = await supabase
      .from("exhibitor_settings")
      .insert({ is_active: true })
      .select()
      .single();
      
    if (insertError) return { error: insertError };
    settingsId = newSettings.id;
  }

  // 2. Update/Insert Translation
  const { data: existing } = await supabase
    .from("exhibitor_settings_translations")
    .select("id")
    .eq("settings_id", settingsId)
    .eq("language_code", translationData.language_code || "sr-Latn")
    .single();

  if (existing) {
    const { error: updateError } = await supabase
      .from("exhibitor_settings_translations")
      .update({
        meta_title: translationData.meta_title,
        meta_description: translationData.meta_description,
        success_title: translationData.success_title,
        success_message: translationData.success_message,
        form_legend_company: translationData.form_legend_company,
        form_legend_space: translationData.form_legend_space,
        consent_text: translationData.consent_text,
        submit_button_text: translationData.submit_button_text,
        sidebar_service_title: translationData.sidebar_service_title,
        sidebar_phone: translationData.sidebar_phone,
        sidebar_email: translationData.sidebar_email,
        sidebar_hours: translationData.sidebar_hours,
        sidebar_pre_title: translationData.sidebar_pre_title,
        sidebar_pre_notes: translationData.sidebar_pre_notes,
        space_types: translationData.space_types,
      })
      .eq("id", existing.id);
      
    if (updateError) return { error: updateError };
  } else {
    const { error: insertError } = await supabase
      .from("exhibitor_settings_translations")
      .insert({
        settings_id: settingsId,
        language_code: translationData.language_code || "sr-Latn",
        meta_title: translationData.meta_title,
        meta_description: translationData.meta_description,
        success_title: translationData.success_title,
        success_message: translationData.success_message,
        form_legend_company: translationData.form_legend_company,
        form_legend_space: translationData.form_legend_space,
        consent_text: translationData.consent_text,
        submit_button_text: translationData.submit_button_text,
        sidebar_service_title: translationData.sidebar_service_title,
        sidebar_phone: translationData.sidebar_phone,
        sidebar_email: translationData.sidebar_email,
        sidebar_hours: translationData.sidebar_hours,
        sidebar_pre_title: translationData.sidebar_pre_title,
        sidebar_pre_notes: translationData.sidebar_pre_notes,
        space_types: translationData.space_types,
      });
      
    if (insertError) return { error: insertError };
  }

  return { error: null, data: { id: settingsId } };
}
