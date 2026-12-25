-- Complete missing CMS & public intake tables for Sumadija Sajam
-- Safe, idempotent migration (IF NOT EXISTS / ON CONFLICT DO NOTHING)

-- 1. Site Settings (theme customizer + global admin settings)
CREATE TABLE IF NOT EXISTS public.site_settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read access for site_settings" ON public.site_settings;
CREATE POLICY "Public read access for site_settings"
    ON public.site_settings FOR SELECT
    TO public
    USING (true);

DROP POLICY IF EXISTS "CMS full access for site_settings" ON public.site_settings;
CREATE POLICY "CMS full access for site_settings"
    ON public.site_settings FOR ALL
    TO public
    USING (true)
    WITH CHECK (true);

DROP TRIGGER IF EXISTS handle_updated_at_site_settings ON public.site_settings;
CREATE TRIGGER handle_updated_at_site_settings
    BEFORE UPDATE ON public.site_settings
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- 2. Partners
CREATE TABLE IF NOT EXISTS public.partners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    tier TEXT NOT NULL DEFAULT 'Partner',
    status TEXT NOT NULL DEFAULT 'ACTIVE',
    link TEXT,
    logo_id UUID REFERENCES public.media_assets(id) ON DELETE SET NULL,
    order_index INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read access for partners" ON public.partners;
CREATE POLICY "Public read access for partners"
    ON public.partners FOR SELECT
    TO public
    USING (true);

DROP POLICY IF EXISTS "CMS full access for partners" ON public.partners;
CREATE POLICY "CMS full access for partners"
    ON public.partners FOR ALL
    TO public
    USING (true)
    WITH CHECK (true);

DROP TRIGGER IF EXISTS handle_updated_at_partners ON public.partners;
CREATE TRIGGER handle_updated_at_partners
    BEFORE UPDATE ON public.partners
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.partners (name, tier, status, link, order_index)
SELECT v.name, v.tier, v.status, v.link, v.order_index
FROM (VALUES
    ('Grad Kragujevac', 'Pokrovitelj', 'ACTIVE', 'https://kragujevac.ls.gov.rs/', 0),
    ('Turistička Organizacija Kragujevac', 'Partner', 'ACTIVE', 'https://gtokg.org.rs/', 1),
    ('Privredna Komora Srbije', 'Partner', 'ACTIVE', 'https://pks.rs/', 2)
) AS v(name, tier, status, link, order_index)
WHERE NOT EXISTS (SELECT 1 FROM public.partners LIMIT 1);

-- 3. Gallery Albums & Images
CREATE TABLE IF NOT EXISTS public.gallery_albums (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Sajmovi',
    date TEXT NOT NULL DEFAULT '',
    description TEXT,
    cover_image TEXT,
    status TEXT NOT NULL DEFAULT 'DRAFT',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.gallery_images (
    id TEXT PRIMARY KEY,
    album_id TEXT NOT NULL REFERENCES public.gallery_albums(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    caption TEXT,
    order_index INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.gallery_albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read access for gallery_albums" ON public.gallery_albums;
CREATE POLICY "Public read access for gallery_albums"
    ON public.gallery_albums FOR SELECT
    TO public
    USING (true);

DROP POLICY IF EXISTS "CMS full access for gallery_albums" ON public.gallery_albums;
CREATE POLICY "CMS full access for gallery_albums"
    ON public.gallery_albums FOR ALL
    TO public
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS "Public read access for gallery_images" ON public.gallery_images;
CREATE POLICY "Public read access for gallery_images"
    ON public.gallery_images FOR SELECT
    TO public
    USING (true);

DROP POLICY IF EXISTS "CMS full access for gallery_images" ON public.gallery_images;
CREATE POLICY "CMS full access for gallery_images"
    ON public.gallery_images FOR ALL
    TO public
    USING (true)
    WITH CHECK (true);

DROP TRIGGER IF EXISTS handle_updated_at_gallery_albums ON public.gallery_albums;
CREATE TRIGGER handle_updated_at_gallery_albums
    BEFORE UPDATE ON public.gallery_albums
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.gallery_albums (id, slug, title, category, date, description, cover_image, status, created_at)
VALUES
    ('album-1', 'sajam-poljoprivrede-2025', 'Sajam Poljoprivrede 2025', 'Sajmovi', 'Septembar 2025', 'Zvanična fotogalerija sa 19. Međunarodnog sajma poljoprivrede u Kragujevcu.', 'https://images.unsplash.com/photo-1595841696677-6489ff3f8cd1?q=80&w=1200&auto=format&fit=crop', 'PUBLISHED', '2025-09-10T00:00:00Z'),
    ('album-2', 'sajam-turizma-2025', 'Sajam Turizma i Seoskog Turizma', 'Sajmovi', 'April 2025', 'Fotografije sa 15. Sajma turizma i seoskog turizma.', 'https://images.unsplash.com/photo-1533105079780-92b9be482077?q=80&w=1200&auto=format&fit=crop', 'PUBLISHED', '2025-04-15T00:00:00Z'),
    ('album-3', 'sajam-automobila-2024', 'Sajam Automobila Kragujevac', 'Sajmovi', 'Decembar 2024', 'Tradicionalni sajam automobila i auto opreme ''Auto Expo Kragujevac''.', 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?q=80&w=1200&auto=format&fit=crop', 'PUBLISHED', '2024-12-05T00:00:00Z'),
    ('album-4', 'deciji-sajam-2024', 'Dečiji Sajam Zimska Čarolija', 'Manifestacije', 'Decembar 2024', 'Bogat edukativni i zabavni program za najmlađe posetioce.', 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=1200&auto=format&fit=crop', 'PUBLISHED', '2024-12-20T00:00:00Z')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.gallery_images (id, album_id, url, caption, order_index)
VALUES
    ('img-1', 'album-1', 'https://images.unsplash.com/photo-1595841696677-6489ff3f8cd1?q=80&w=1200&auto=format&fit=crop', 'Glavna hala - otvaranje sajma', 0),
    ('img-2', 'album-1', 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?q=80&w=1200&auto=format&fit=crop', 'Poljoprivredna mehanizacija na otvorenom platou', 1),
    ('img-3', 'album-1', 'https://images.unsplash.com/photo-1589923188900-85dae523342b?q=80&w=1200&auto=format&fit=crop', 'Izložba organskih proizvoda i voćarstva', 2),
    ('img-4', 'album-2', 'https://images.unsplash.com/photo-1533105079780-92b9be482077?q=80&w=1200&auto=format&fit=crop', 'Promocija turističkih regija Srbije', 0),
    ('img-5', 'album-2', 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=1200&auto=format&fit=crop', 'Prezentacije turističkih organizacija', 1),
    ('img-6', 'album-3', 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?q=80&w=1200&auto=format&fit=crop', 'Premijere novih modela automobila', 0),
    ('img-7', 'album-3', 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1200&auto=format&fit=crop', 'Izložbeni prostor u Hali A', 1),
    ('img-8', 'album-4', 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=1200&auto=format&fit=crop', 'Kreativne radionice i predstave', 0)
ON CONFLICT (id) DO NOTHING;

-- 4. Shared CMS Categories
CREATE TABLE IF NOT EXISTS public.cms_categories (
    scope TEXT NOT NULL,
    name TEXT NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (scope, name)
);

ALTER TABLE public.cms_categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read access for cms_categories" ON public.cms_categories;
CREATE POLICY "Public read access for cms_categories"
    ON public.cms_categories FOR SELECT
    TO public
    USING (true);

DROP POLICY IF EXISTS "CMS full access for cms_categories" ON public.cms_categories;
CREATE POLICY "CMS full access for cms_categories"
    ON public.cms_categories FOR ALL
    TO public
    USING (true)
    WITH CHECK (true);

INSERT INTO public.cms_categories (scope, name, sort_order) VALUES
    ('news', 'Vesti', 0),
    ('news', 'Saopštenja', 1),
    ('news', 'Najave sajmova', 2),
    ('news', 'Izveštaji', 3),
    ('news', 'Mediji i PR', 4),
    ('event', 'Sajmovi', 0),
    ('event', 'Kongresi i seminari', 1),
    ('event', 'Izložbe', 2),
    ('event', 'Konferencije', 3),
    ('event', 'Koncerti i zabava', 4),
    ('event', 'Specijalni događaji', 5),
    ('partner', 'Pokrovitelj', 0),
    ('partner', 'Strateški partner', 1),
    ('partner', 'Partner', 2),
    ('partner', 'Medijski partner', 3),
    ('gallery', 'Sajmovi', 0),
    ('gallery', 'Manifestacije', 1),
    ('gallery', 'Kongresi', 2),
    ('gallery', 'Prostor i hale', 3)
ON CONFLICT (scope, name) DO NOTHING;

-- 5. Contact Inquiries
CREATE TABLE IF NOT EXISTS public.contact_inquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    topic TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'NEW',
    admin_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.contact_inquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public insert contact_inquiries" ON public.contact_inquiries;
CREATE POLICY "Public insert contact_inquiries"
    ON public.contact_inquiries FOR INSERT
    TO public
    WITH CHECK (true);

DROP POLICY IF EXISTS "CMS full access contact_inquiries" ON public.contact_inquiries;
CREATE POLICY "CMS full access contact_inquiries"
    ON public.contact_inquiries FOR ALL
    TO public
    USING (true)
    WITH CHECK (true);

DROP TRIGGER IF EXISTS handle_updated_at_contact_inquiries ON public.contact_inquiries;
CREATE TRIGGER handle_updated_at_contact_inquiries
    BEFORE UPDATE ON public.contact_inquiries
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- 6. Space Rental Inquiries
CREATE TABLE IF NOT EXISTS public.space_rental_inquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization TEXT NOT NULL,
    contact_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    space_slug TEXT NOT NULL,
    event_type TEXT NOT NULL,
    date_from DATE NOT NULL,
    attendees INT,
    message TEXT,
    status TEXT NOT NULL DEFAULT 'NEW',
    admin_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.space_rental_inquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public insert space_rental_inquiries" ON public.space_rental_inquiries;
CREATE POLICY "Public insert space_rental_inquiries"
    ON public.space_rental_inquiries FOR INSERT
    TO public
    WITH CHECK (true);

DROP POLICY IF EXISTS "CMS full access space_rental_inquiries" ON public.space_rental_inquiries;
CREATE POLICY "CMS full access space_rental_inquiries"
    ON public.space_rental_inquiries FOR ALL
    TO public
    USING (true)
    WITH CHECK (true);

DROP TRIGGER IF EXISTS handle_updated_at_space_rental_inquiries ON public.space_rental_inquiries;
CREATE TRIGGER handle_updated_at_space_rental_inquiries
    BEFORE UPDATE ON public.space_rental_inquiries
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- 7. Newsletter Subscribers
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'ACTIVE',
    source TEXT NOT NULL DEFAULT 'homepage',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public insert newsletter_subscribers" ON public.newsletter_subscribers;
CREATE POLICY "Public insert newsletter_subscribers"
    ON public.newsletter_subscribers FOR INSERT
    TO public
    WITH CHECK (true);

DROP POLICY IF EXISTS "CMS full access newsletter_subscribers" ON public.newsletter_subscribers;
CREATE POLICY "CMS full access newsletter_subscribers"
    ON public.newsletter_subscribers FOR ALL
    TO public
    USING (true)
    WITH CHECK (true);
