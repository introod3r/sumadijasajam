-- Partners Table
CREATE TABLE public.partners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    tier TEXT NOT NULL DEFAULT 'Partner', -- 'Pokrovitelj', 'Partner', 'Medijski'
    link TEXT,
    logo_id UUID REFERENCES public.media_assets(id) ON DELETE SET NULL,
    order_index INT DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Public read access for partners"
    ON public.partners FOR SELECT
    TO public
    USING (true);

CREATE POLICY "Admin full access for partners"
    ON public.partners FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.user_roles
            WHERE user_roles.user_id = auth.uid()
            AND user_roles.role IN ('ADMIN', 'EDITOR')
        )
    );

-- Add updated_at trigger
CREATE TRIGGER handle_updated_at_partners
    BEFORE UPDATE ON public.partners
    FOR EACH ROW
    EXECUTE FUNCTION moddatetime(updated_at);
