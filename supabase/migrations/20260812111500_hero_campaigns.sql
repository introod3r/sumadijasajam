CREATE TABLE IF NOT EXISTS hero_campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    is_active BOOLEAN NOT NULL DEFAULT false,
    image_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS hero_campaign_translations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES hero_campaigns(id) ON DELETE CASCADE,
    language_code TEXT NOT NULL,
    
    badge TEXT,
    subtitle TEXT,
    title TEXT NOT NULL,
    description TEXT,
    
    primary_button_text TEXT,
    primary_button_link TEXT,
    secondary_button_text TEXT,
    secondary_button_link TEXT,
    
    fact_1_label TEXT,
    fact_1_value TEXT,
    fact_2_label TEXT,
    fact_2_value TEXT,
    fact_3_label TEXT,
    fact_3_value TEXT,
    fact_4_label TEXT,
    fact_4_value TEXT,

    UNIQUE(campaign_id, language_code)
);

-- Partial index to ensure only one campaign can be active at a time
-- We'll enforce this logic via API for simplicity, but a partial unique index can be used:
CREATE UNIQUE INDEX IF NOT EXISTS hero_campaigns_active_idx ON hero_campaigns (is_active) WHERE is_active = true;

-- RLS Setup
ALTER TABLE hero_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE hero_campaign_translations ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Public read access for hero_campaigns" ON hero_campaigns FOR SELECT USING (true);
CREATE POLICY "Public read access for hero_campaign_translations" ON hero_campaign_translations FOR SELECT USING (true);

-- Authenticated full access (assuming admin interface)
CREATE POLICY "Auth full access for hero_campaigns" ON hero_campaigns FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Auth full access for hero_campaign_translations" ON hero_campaign_translations FOR ALL TO authenticated USING (true) WITH CHECK (true);
