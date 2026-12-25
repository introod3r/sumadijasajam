-- ==========================================
-- Faza 2: Osnova sistema - RBAC, Permissions, Audit Logs
-- ==========================================

-- Omogući UUID generisanje
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Tabele za uloge (Roles)
CREATE TABLE public.roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Podrazumevane uloge
INSERT INTO public.roles (name, description) VALUES
    ('superadmin', 'Ima puna prava nad čitavim sistemom.'),
    ('admin', 'Administracija CMS-a bez sistemskih podešavanja.'),
    ('editor', 'Može da kreira i menja sadržaj, ali ne može da briše kritične elemente.'),
    ('author', 'Može da kreira svoj sadržaj i menja isti u draft stanju.');

-- 2. Tabele za dozvole (Permissions)
CREATE TABLE public.permissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) UNIQUE NOT NULL,
    description TEXT
);

INSERT INTO public.permissions (name, description) VALUES
    ('events:create', 'Kreiranje novih događaja'),
    ('events:update', 'Ažuriranje događaja'),
    ('events:delete', 'Brisanje događaja'),
    ('events:publish', 'Objavljivanje događaja'),
    ('pages:create', 'Kreiranje novih stranica'),
    ('pages:update', 'Ažuriranje stranica'),
    ('pages:publish', 'Objavljivanje stranica'),
    ('media:create', 'Upload medija'),
    ('media:delete', 'Brisanje medija');

-- 3. Vezna tabela Role -> Permissions
CREATE TABLE public.role_permissions (
    role_id UUID REFERENCES public.roles(id) ON DELETE CASCADE,
    permission_id UUID REFERENCES public.permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- Dodela dozvola superadminu (SVE)
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r, public.permissions p WHERE r.name = 'superadmin';

-- 4. Vezna tabela User -> Roles
CREATE TABLE public.user_roles (
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    role_id UUID REFERENCES public.roles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, role_id)
);

-- 5. Audit log
CREATE TABLE public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    action VARCHAR(255) NOT NULL,
    resource_type VARCHAR(255) NOT NULL,
    resource_id UUID,
    previous_state JSONB,
    new_state JSONB,
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    ip_address VARCHAR(45)
);

-- 6. Helper funkcija za RLS (da li korisnik ima određenu permisiju)
CREATE OR REPLACE FUNCTION public.has_permission(required_permission VARCHAR)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER -- izvršava se sa pravima kreatora (izbegava RLS na tabelama permisija)
AS $$
DECLARE
    user_has_permission BOOLEAN;
BEGIN
    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles ur
        JOIN public.role_permissions rp ON ur.role_id = rp.role_id
        JOIN public.permissions p ON rp.permission_id = p.id
        WHERE ur.user_id = auth.uid() 
          AND (p.name = required_permission OR p.name = 'all')
    ) INTO user_has_permission;
    
    RETURN user_has_permission;
END;
$$;

-- Podesi sigurnosna pravila na RLS (Row Level Security)
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Svi autentifikovani korisnici mogu da čitaju uloge i permisije
CREATE POLICY "Allow read access to roles" ON public.roles FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Allow read access to permissions" ON public.permissions FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Allow read access to role_permissions" ON public.role_permissions FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Allow read access to user_roles for own user or superadmin" ON public.user_roles 
    FOR SELECT USING (auth.uid() = user_id OR public.has_permission('system:admin'));

-- Audit log mogu da vide samo admini
CREATE POLICY "Allow read audit_logs for admins" ON public.audit_logs 
    FOR SELECT USING (public.has_permission('system:admin'));

-- Audit log dozvoljava insert svim auth korsinicima (bez ograničenja) kako bi backend triggeri radili
CREATE POLICY "Allow insert audit_logs for system" ON public.audit_logs 
    FOR INSERT WITH CHECK (true);
