-- ==========================================
-- Faza 4: Headless CMS - Events, News, Exhibitors
-- ==========================================

-- INSERT NEW PERMISSIONS FIRST (For news and exhibitors)
INSERT INTO public.permissions (name, description) VALUES
    ('news:create', 'Kreiranje vesti'),
    ('news:update', 'Ažuriranje vesti'),
    ('exhibitors:create', 'Kreiranje izlagača'),
    ('exhibitors:update', 'Ažuriranje izlagača')
ON CONFLICT DO NOTHING;

-- Dodeli ih superadminu (i ostalima po potrebi, ali za sad samo da postoje)
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r, public.permissions p 
WHERE r.name = 'superadmin' AND p.name IN ('news:create', 'news:update', 'exhibitors:create', 'exhibitors:update')
ON CONFLICT DO NOTHING;


-- ==========================================
-- 1. DOGAĐAJI / SAJMOVI (Events)
-- ==========================================

CREATE TABLE public.events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug VARCHAR(255) UNIQUE NOT NULL,
    category VARCHAR(100),
    status VARCHAR(50) DEFAULT 'najava',
    start_date DATE,
    end_date DATE,
    date_confirmed BOOLEAN DEFAULT false,
    location VARCHAR(255),
    hall VARCHAR(255),
    organizer VARCHAR(255),
    featured BOOLEAN DEFAULT false,
    image_id UUID REFERENCES public.media_assets(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE TABLE public.event_translations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    language_code VARCHAR(10) NOT NULL,
    status public.publish_status DEFAULT 'DRAFT',
    title VARCHAR(255) NOT NULL,
    excerpt TEXT,
    description_blocks JSONB DEFAULT '[]'::jsonb,
    program JSONB DEFAULT '[]'::jsonb,
    documents JSONB DEFAULT '[]'::jsonb,
    seo_metadata JSONB,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    UNIQUE (event_id, language_code)
);

CREATE TABLE public.event_revisions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    translation_id UUID NOT NULL REFERENCES public.event_translations(id) ON DELETE CASCADE,
    status public.publish_status NOT NULL,
    title VARCHAR(255) NOT NULL,
    excerpt TEXT,
    description_blocks JSONB NOT NULL,
    program JSONB NOT NULL,
    documents JSONB NOT NULL,
    seo_metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- ==========================================
-- 2. VESTI (News)
-- ==========================================

CREATE TABLE public.news (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug VARCHAR(255) UNIQUE NOT NULL,
    category VARCHAR(100),
    featured BOOLEAN DEFAULT false,
    image_id UUID REFERENCES public.media_assets(id) ON DELETE SET NULL,
    publish_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE TABLE public.news_translations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    news_id UUID NOT NULL REFERENCES public.news(id) ON DELETE CASCADE,
    language_code VARCHAR(10) NOT NULL,
    status public.publish_status DEFAULT 'DRAFT',
    title VARCHAR(255) NOT NULL,
    excerpt TEXT,
    content_blocks JSONB DEFAULT '[]'::jsonb,
    seo_metadata JSONB,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    UNIQUE (news_id, language_code)
);

CREATE TABLE public.news_revisions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    translation_id UUID NOT NULL REFERENCES public.news_translations(id) ON DELETE CASCADE,
    status public.publish_status NOT NULL,
    title VARCHAR(255) NOT NULL,
    excerpt TEXT,
    content_blocks JSONB NOT NULL,
    seo_metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- ==========================================
-- 3. IZLAGAČI (Exhibitors)
-- ==========================================

CREATE TABLE public.exhibitors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    website_url VARCHAR(255),
    logo_id UUID REFERENCES public.media_assets(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE TABLE public.exhibitor_translations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exhibitor_id UUID NOT NULL REFERENCES public.exhibitors(id) ON DELETE CASCADE,
    language_code VARCHAR(10) NOT NULL,
    status public.publish_status DEFAULT 'DRAFT',
    description TEXT,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    UNIQUE (exhibitor_id, language_code)
);

CREATE TABLE public.exhibitor_revisions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    translation_id UUID NOT NULL REFERENCES public.exhibitor_translations(id) ON DELETE CASCADE,
    status public.publish_status NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE TABLE public.event_exhibitors (
    event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,
    exhibitor_id UUID REFERENCES public.exhibitors(id) ON DELETE CASCADE,
    hall VARCHAR(100),
    stand_number VARCHAR(100),
    PRIMARY KEY (event_id, exhibitor_id)
);


-- ==========================================
-- TRIGGERS & RLS 
-- ==========================================

-- Ažuriranje `updated_at` polja
CREATE TRIGGER set_events_updated_at BEFORE UPDATE ON public.events FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER set_event_translations_updated_at BEFORE UPDATE ON public.event_translations FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER set_news_updated_at BEFORE UPDATE ON public.news FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER set_news_translations_updated_at BEFORE UPDATE ON public.news_translations FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER set_exhibitors_updated_at BEFORE UPDATE ON public.exhibitors FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER set_exhibitor_translations_updated_at BEFORE UPDATE ON public.exhibitor_translations FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


-- REVIZIJE ZA EVENTS
CREATE OR REPLACE FUNCTION public.save_event_revision() RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.event_revisions (translation_id, status, title, excerpt, description_blocks, program, documents, seo_metadata, created_by, created_at)
    VALUES (OLD.id, OLD.status, OLD.title, OLD.excerpt, OLD.description_blocks, OLD.program, OLD.documents, OLD.seo_metadata, auth.uid(), NOW());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_save_event_revision BEFORE UPDATE ON public.event_translations FOR EACH ROW
WHEN (OLD.title IS DISTINCT FROM NEW.title OR OLD.status IS DISTINCT FROM NEW.status OR OLD.description_blocks IS DISTINCT FROM NEW.description_blocks)
EXECUTE FUNCTION public.save_event_revision();


-- REVIZIJE ZA NEWS
CREATE OR REPLACE FUNCTION public.save_news_revision() RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.news_revisions (translation_id, status, title, excerpt, content_blocks, seo_metadata, created_by, created_at)
    VALUES (OLD.id, OLD.status, OLD.title, OLD.excerpt, OLD.content_blocks, OLD.seo_metadata, auth.uid(), NOW());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_save_news_revision BEFORE UPDATE ON public.news_translations FOR EACH ROW
WHEN (OLD.title IS DISTINCT FROM NEW.title OR OLD.status IS DISTINCT FROM NEW.status OR OLD.content_blocks IS DISTINCT FROM NEW.content_blocks)
EXECUTE FUNCTION public.save_news_revision();


-- REVIZIJE ZA EXHIBITORS
CREATE OR REPLACE FUNCTION public.save_exhibitor_revision() RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.exhibitor_revisions (translation_id, status, description, created_by, created_at)
    VALUES (OLD.id, OLD.status, OLD.description, auth.uid(), NOW());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_save_exhibitor_revision BEFORE UPDATE ON public.exhibitor_translations FOR EACH ROW
WHEN (OLD.description IS DISTINCT FROM NEW.description OR OLD.status IS DISTINCT FROM NEW.status)
EXECUTE FUNCTION public.save_exhibitor_revision();


-- ENABLE RLS
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_revisions ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news_revisions ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.exhibitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exhibitor_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exhibitor_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_exhibitors ENABLE ROW LEVEL SECURITY;

-- EVENTS RLS
CREATE POLICY "Allow public read access to events" ON public.events FOR SELECT USING (true);
CREATE POLICY "Allow modify events" ON public.events FOR ALL USING (public.has_permission('events:update'));

CREATE POLICY "Allow public read published event_translations" ON public.event_translations FOR SELECT USING (status = 'PUBLISHED');
CREATE POLICY "Allow read all event_translations for editors" ON public.event_translations FOR SELECT USING (auth.role() = 'authenticated' AND public.has_permission('events:create'));
CREATE POLICY "Allow modify event_translations" ON public.event_translations FOR ALL USING (public.has_permission('events:update'));

CREATE POLICY "Allow read event_revisions for editors" ON public.event_revisions FOR SELECT USING (public.has_permission('events:update'));
CREATE POLICY "Allow insert event_revisions for system" ON public.event_revisions FOR INSERT WITH CHECK (public.has_permission('events:update'));

-- NEWS RLS
CREATE POLICY "Allow public read access to news" ON public.news FOR SELECT USING (true);
CREATE POLICY "Allow modify news" ON public.news FOR ALL USING (public.has_permission('news:update'));

CREATE POLICY "Allow public read published news_translations" ON public.news_translations FOR SELECT USING (status = 'PUBLISHED');
CREATE POLICY "Allow read all news_translations for editors" ON public.news_translations FOR SELECT USING (auth.role() = 'authenticated' AND public.has_permission('news:create'));
CREATE POLICY "Allow modify news_translations" ON public.news_translations FOR ALL USING (public.has_permission('news:update'));

CREATE POLICY "Allow read news_revisions for editors" ON public.news_revisions FOR SELECT USING (public.has_permission('news:update'));
CREATE POLICY "Allow insert news_revisions for system" ON public.news_revisions FOR INSERT WITH CHECK (public.has_permission('news:update'));

-- EXHIBITORS RLS
CREATE POLICY "Allow public read access to exhibitors" ON public.exhibitors FOR SELECT USING (true);
CREATE POLICY "Allow modify exhibitors" ON public.exhibitors FOR ALL USING (public.has_permission('exhibitors:update'));

CREATE POLICY "Allow public read published exhibitor_translations" ON public.exhibitor_translations FOR SELECT USING (status = 'PUBLISHED');
CREATE POLICY "Allow read all exhibitor_translations for editors" ON public.exhibitor_translations FOR SELECT USING (auth.role() = 'authenticated' AND public.has_permission('exhibitors:create'));
CREATE POLICY "Allow modify exhibitor_translations" ON public.exhibitor_translations FOR ALL USING (public.has_permission('exhibitors:update'));

CREATE POLICY "Allow read exhibitor_revisions for editors" ON public.exhibitor_revisions FOR SELECT USING (public.has_permission('exhibitors:update'));
CREATE POLICY "Allow insert exhibitor_revisions for system" ON public.exhibitor_revisions FOR INSERT WITH CHECK (public.has_permission('exhibitors:update'));

-- EVENT EXHIBITORS RLS
CREATE POLICY "Allow public read event_exhibitors" ON public.event_exhibitors FOR SELECT USING (true);
CREATE POLICY "Allow modify event_exhibitors" ON public.event_exhibitors FOR ALL USING (public.has_permission('events:update'));
