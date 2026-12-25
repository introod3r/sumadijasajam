-- ==========================================
-- Faza 3: Headless CMS - Pages & Structured Blocks
-- ==========================================

-- 1. Status Publikacije (Enum)
CREATE TYPE public.publish_status AS ENUM (
    'DRAFT', 
    'REVIEW', 
    'APPROVED', 
    'PUBLISHED', 
    'ARCHIVED'
);

-- 2. Tabela: Logička Stranica (ne prevodi se)
CREATE TABLE public.pages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug VARCHAR(255) UNIQUE NOT NULL, -- npr 'pocetna', 'kontakt'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- 3. Tabela: Prevod stranice sa blokovima
CREATE TABLE public.page_translations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    page_id UUID NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE,
    language_code VARCHAR(10) NOT NULL, -- npr 'sr-Latn', 'en'
    status public.publish_status DEFAULT 'DRAFT',
    title VARCHAR(255) NOT NULL,
    seo_metadata JSONB, -- opcionalno, za meta tagove
    blocks JSONB DEFAULT '[]'::jsonb, -- Strukturirani sadržaj blokova
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    -- Jedan prevod po stranici i jeziku
    UNIQUE (page_id, language_code)
);

-- 4. Tabela: Revizije (Snapshot)
CREATE TABLE public.page_revisions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    translation_id UUID NOT NULL REFERENCES public.page_translations(id) ON DELETE CASCADE,
    status public.publish_status NOT NULL,
    title VARCHAR(255) NOT NULL,
    blocks JSONB NOT NULL,
    seo_metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- Triger funkcija za ažuriranje `updated_at` (pages)
CREATE TRIGGER set_pages_updated_at
    BEFORE UPDATE ON public.pages
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Triger funkcija za ažuriranje `updated_at` (page_translations)
CREATE TRIGGER set_page_translations_updated_at
    BEFORE UPDATE ON public.page_translations
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- 5. Triger funkcija za automatsko čuvanje revizije PRE nego što se update-uje translation
CREATE OR REPLACE FUNCTION public.save_page_revision()
RETURNS TRIGGER AS $$
BEGIN
    -- Uvek sačuvaj staro stanje u page_revisions tabelu
    INSERT INTO public.page_revisions (
        translation_id, 
        status, 
        title, 
        blocks, 
        seo_metadata, 
        created_by,
        created_at
    )
    VALUES (
        OLD.id,
        OLD.status,
        OLD.title,
        OLD.blocks,
        OLD.seo_metadata,
        auth.uid(), -- Korisnik koji vrši promenu
        NOW()
    );
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_save_page_revision
    BEFORE UPDATE ON public.page_translations
    FOR EACH ROW
    -- Ako se podaci zaista menjaju (ignorisi proste "touch" zahteve)
    WHEN (OLD.title IS DISTINCT FROM NEW.title OR OLD.blocks IS DISTINCT FROM NEW.blocks OR OLD.status IS DISTINCT FROM NEW.status)
    EXECUTE FUNCTION public.save_page_revision();


-- 6. Sigurnost - Row Level Security (RLS)

ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_revisions ENABLE ROW LEVEL SECURITY;

-- Pages RLS: 
-- Svi mogu da čitaju pages 
CREATE POLICY "Allow public read access to pages" 
    ON public.pages FOR SELECT USING (true);

-- Kreiranje stranice zahteva 'pages:create'
CREATE POLICY "Allow create pages" 
    ON public.pages FOR INSERT 
    WITH CHECK (public.has_permission('pages:create'));

-- Update zahteva 'pages:update'
CREATE POLICY "Allow update pages" 
    ON public.pages FOR UPDATE 
    USING (public.has_permission('pages:update'));


-- Page Translations RLS:
-- 1. Javnost vidi samo PUBLISHED
CREATE POLICY "Allow public read published page translations" 
    ON public.page_translations FOR SELECT 
    USING (status = 'PUBLISHED');

-- 2. Autentifikovani (sa pravom čitanja) mogu da vide SVE (i Draft)
CREATE POLICY "Allow read all page translations for editors" 
    ON public.page_translations FOR SELECT 
    USING (auth.role() = 'authenticated' AND public.has_permission('pages:create'));

-- 3. Kreiranje prevoda
CREATE POLICY "Allow create page translations" 
    ON public.page_translations FOR INSERT 
    WITH CHECK (public.has_permission('pages:create'));

-- 4. Update prevoda 
-- Update dozvoljen ako korisnik ima pages:update
CREATE POLICY "Allow update page translations" 
    ON public.page_translations FOR UPDATE 
    USING (public.has_permission('pages:update'));


-- Page Revisions RLS:
-- 1. Samo editori mogu da čitaju revizije
CREATE POLICY "Allow read page revisions for editors" 
    ON public.page_revisions FOR SELECT 
    USING (public.has_permission('pages:update'));

-- 2. Sistem (trigeri) mora moći da upisuje u page_revisions. Triger je SECURITY DEFINER pa ovo nije striktno potrebno,
-- ali ako se radi insert iz koda, korisnik mora imati update dozvolu na pages.
CREATE POLICY "Allow insert page revisions for system" 
    ON public.page_revisions FOR INSERT 
    WITH CHECK (public.has_permission('pages:update'));
