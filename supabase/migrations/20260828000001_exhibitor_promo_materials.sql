-- Migration: Exhibitor Promo Materials & MinIO folder structure
CREATE TABLE IF NOT EXISTS exhibitor_promo_materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_name TEXT NOT NULL,
    pib TEXT,
    contact_person TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    event_id UUID REFERENCES events(id) ON DELETE SET NULL,
    event_name TEXT,
    description TEXT,
    website TEXT,
    social_instagram TEXT,
    social_facebook TEXT,
    social_linkedin TEXT,
    minio_folder TEXT NOT NULL,
    logo_file JSONB,
    social_media_files JSONB DEFAULT '[]'::jsonb,
    catalog_files JSONB DEFAULT '[]'::jsonb,
    status TEXT NOT NULL DEFAULT 'NEW',
    admin_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE exhibitor_promo_materials ENABLE ROW LEVEL SECURITY;

CREATE POLICY " Public insert exhibitor_promo_materials\ 
ON exhibitor_promo_materials 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY \Admin full access exhibitor_promo_materials\ 
ON exhibitor_promo_materials 
FOR ALL 
USING (true)
WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_promo_materials_company ON exhibitor_promo_materials(company_name);
CREATE INDEX IF NOT EXISTS idx_promo_materials_status ON exhibitor_promo_materials(status);
CREATE INDEX IF NOT EXISTS idx_promo_materials_event ON exhibitor_promo_materials(event_id);
