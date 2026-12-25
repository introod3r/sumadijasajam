-- ==========================================
-- Faza 2: Media Assets & Supabase Storage integration
-- ==========================================

-- Napomena: Bucket 'media' mora biti kreiran kroz Supabase Dashboard ili pozivom API-ja,
-- pošto storage migracije zavise od internih Supabase Storage API-ja.

CREATE TABLE public.media_assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    filename VARCHAR(255) NOT NULL,
    storage_path VARCHAR(255) NOT NULL,
    mime_type VARCHAR(100),
    size_bytes BIGINT,
    width INTEGER,
    height INTEGER,
    alt_text VARCHAR(255),
    title VARCHAR(255),
    description TEXT,
    folder VARCHAR(255) DEFAULT '/',
    focal_point JSONB, -- npr { x: 50, y: 50 }
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- Indeks za brzu pretragu foldera
CREATE INDEX idx_media_assets_folder ON public.media_assets(folder);

-- RLS
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;

-- 1. Svi mogu da čitaju medije
CREATE POLICY "Allow public read access to media assets" 
    ON public.media_assets FOR SELECT USING (true);

-- 2. Samo korisnici sa 'media:create' mogu da ubacuju (Editori, Admini)
CREATE POLICY "Allow insert for users with media:create" 
    ON public.media_assets FOR INSERT 
    WITH CHECK (public.has_permission('media:create'));

-- 3. Update samo sa dozvolom 'media:update'
CREATE POLICY "Allow update for users with media:update" 
    ON public.media_assets FOR UPDATE 
    USING (public.has_permission('media:update'));

-- 4. Brisanje samo sa 'media:delete'
CREATE POLICY "Allow delete for users with media:delete" 
    ON public.media_assets FOR DELETE 
    USING (public.has_permission('media:delete'));

-- Funkcija za automatsko ažuriranje updated_at timestampa
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER set_media_updated_at
    BEFORE UPDATE ON public.media_assets
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();
