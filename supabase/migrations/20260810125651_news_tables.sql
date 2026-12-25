-- Create News tables for the blog/news section

CREATE TABLE IF NOT EXISTS public.news (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL DEFAULT 'najave',
    image_id TEXT,
    related_event_slug TEXT,
    published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

CREATE TABLE IF NOT EXISTS public.news_translations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    news_id UUID NOT NULL REFERENCES public.news(id) ON DELETE CASCADE,
    language_code TEXT NOT NULL DEFAULT 'sr-Latn',
    title TEXT NOT NULL,
    excerpt TEXT,
    body JSONB NOT NULL DEFAULT '[]'::jsonb,
    status public.publish_status DEFAULT 'DRAFT',
    seo_metadata JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    UNIQUE(news_id, language_code)
);

-- Enable RLS
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news_translations ENABLE ROW LEVEL SECURITY;

-- Public can read all news entries, but we filter by translation status
CREATE POLICY "Public can view news" ON public.news
    FOR SELECT USING (true);

CREATE POLICY "Public can view published news translations" ON public.news_translations
    FOR SELECT USING (status = 'PUBLISHED'::public.publish_status);

-- Service role / admins can do all
CREATE POLICY "Admins can manage news" ON public.news
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Admins can manage news translations" ON public.news_translations
    USING (true)
    WITH CHECK (true);

-- Triggers for updated_at
CREATE TRIGGER update_news_updated_at
    BEFORE UPDATE ON public.news
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_news_translations_updated_at
    BEFORE UPDATE ON public.news_translations
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();
