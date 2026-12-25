CREATE TABLE IF NOT EXISTS exhibitor_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS exhibitor_settings_translations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    settings_id UUID NOT NULL REFERENCES exhibitor_settings(id) ON DELETE CASCADE,
    language_code TEXT NOT NULL,
    
    meta_title TEXT,
    meta_description TEXT,
    
    success_title TEXT,
    success_message TEXT,
    
    form_legend_company TEXT,
    form_legend_space TEXT,
    consent_text TEXT,
    submit_button_text TEXT,
    
    sidebar_service_title TEXT,
    sidebar_phone TEXT,
    sidebar_email TEXT,
    sidebar_hours TEXT,
    
    sidebar_pre_title TEXT,
    sidebar_pre_notes TEXT,
    
    space_types TEXT[],
    
    UNIQUE(settings_id, language_code)
);

-- Partial index to ensure only one setting can be active at a time
CREATE UNIQUE INDEX IF NOT EXISTS exhibitor_settings_active_idx ON exhibitor_settings (is_active) WHERE is_active = true;

-- RLS Setup
ALTER TABLE exhibitor_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE exhibitor_settings_translations ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Public read access for exhibitor_settings" ON exhibitor_settings FOR SELECT USING (true);
CREATE POLICY "Public read access for exhibitor_settings_translations" ON exhibitor_settings_translations FOR SELECT USING (true);

-- Authenticated full access
CREATE POLICY "Auth full access for exhibitor_settings" ON exhibitor_settings FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Auth full access for exhibitor_settings_translations" ON exhibitor_settings_translations FOR ALL TO authenticated USING (true) WITH CHECK (true);
