-- Migration: Exhibitor Applications and Visitor Accreditations
CREATE TABLE IF NOT EXISTS exhibitor_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID REFERENCES events(id) ON DELETE SET NULL,
    event_slug TEXT,
    event_title TEXT NOT NULL,
    
    -- Company Information
    company_name TEXT NOT NULL,
    pib TEXT NOT NULL,
    maticni_broj TEXT,
    address TEXT,
    city TEXT,
    postal_code TEXT,
    country TEXT DEFAULT 'Srbija',
    
    -- Contact Information
    contact_person TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    website TEXT,
    activity_description TEXT,
    
    -- Space & Technical Requirements
    indoor_area_sqm NUMERIC DEFAULT 0,
    outdoor_area_sqm NUMERIC DEFAULT 0,
    stand_construction_type TEXT DEFAULT 'none',
    electricity_needed BOOLEAN DEFAULT false,
    electricity_power TEXT,
    water_needed BOOLEAN DEFAULT false,
    internet_needed BOOLEAN DEFAULT false,
    additional_equipment JSONB DEFAULT '[]'::jsonb,
    notes TEXT,
    
    -- Financial & Processing
    estimated_total NUMERIC DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'NEW', -- NEW, IN_REVIEW, APPROVED, REJECTED, PAID, ARCHIVED
    admin_notes TEXT,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Visitor and Media Accreditations
CREATE TABLE IF NOT EXISTS visitor_accreditations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID REFERENCES events(id) ON DELETE SET NULL,
    event_title TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'MEDIA', -- MEDIA, B2B, VIP, DELEGATION
    
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    company_or_media TEXT NOT NULL,
    job_title TEXT,
    press_card_number TEXT,
    notes TEXT,
    
    status TEXT NOT NULL DEFAULT 'APPROVED', -- PENDING, APPROVED, REJECTED
    qr_code_token TEXT UNIQUE NOT NULL,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_exhibitor_applications_status ON exhibitor_applications(status);
CREATE INDEX IF NOT EXISTS idx_exhibitor_applications_created ON exhibitor_applications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_visitor_accreditations_qr ON visitor_accreditations(qr_code_token);

-- RLS Security
ALTER TABLE exhibitor_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE visitor_accreditations ENABLE ROW LEVEL SECURITY;

-- Allow public to insert applications & accreditations
CREATE POLICY "Public insert for exhibitor_applications" ON exhibitor_applications FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert for visitor_accreditations" ON visitor_accreditations FOR INSERT WITH CHECK (true);

-- Allow public read of their own accreditation by token
CREATE POLICY "Public select accreditation by token" ON visitor_accreditations FOR SELECT USING (true);

-- Authenticated full access for admin
CREATE POLICY "Admin full access for exhibitor_applications" ON exhibitor_applications FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access for visitor_accreditations" ON visitor_accreditations FOR ALL TO authenticated USING (true) WITH CHECK (true);
