-- Production Auth & RLS Hardening Migration (Applied after verifying Supabase Auth login 200 OK)

-- 1. Ensure superadmin has missing media:update and system:admin permissions
INSERT INTO public.permissions (name, description)
VALUES
  ('media:update', 'Update media asset metadata'),
  ('system:admin', 'Full CMS administration and audit log access')
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE r.name = 'superadmin'
  AND p.name IN ('media:update', 'system:admin')
ON CONFLICT DO NOTHING;

-- 2. Enable RLS on public.media_assets and scope write policies to authenticated
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow delete for users with media:delete" ON public.media_assets;
CREATE POLICY "Allow delete for users with media:delete"
  ON public.media_assets FOR DELETE TO authenticated
  USING (public.has_permission('media:delete'::character varying));

DROP POLICY IF EXISTS "Allow insert for users with media:create" ON public.media_assets;
CREATE POLICY "Allow insert for users with media:create"
  ON public.media_assets FOR INSERT TO authenticated
  WITH CHECK (public.has_permission('media:create'::character varying));

DROP POLICY IF EXISTS "Allow update for users with media:update" ON public.media_assets;
CREATE POLICY "Allow update for users with media:update"
  ON public.media_assets FOR UPDATE TO authenticated
  USING (public.has_permission('media:update'::character varying))
  WITH CHECK (public.has_permission('media:update'::character varying));

-- 3. Scope existing has_permission() policies on public-readable tables to authenticated
DROP POLICY IF EXISTS "Allow modify event_exhibitors" ON public.event_exhibitors;
CREATE POLICY "Allow modify event_exhibitors"
  ON public.event_exhibitors FOR ALL TO authenticated
  USING (public.has_permission('events:update'::character varying) OR public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('events:update'::character varying) OR public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Allow modify exhibitors" ON public.exhibitors;
CREATE POLICY "Allow modify exhibitors"
  ON public.exhibitors FOR ALL TO authenticated
  USING (public.has_permission('exhibitors:update'::character varying) OR public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('exhibitors:update'::character varying) OR public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Allow modify exhibitor_translations" ON public.exhibitor_translations;
CREATE POLICY "Allow modify exhibitor_translations"
  ON public.exhibitor_translations FOR ALL TO authenticated
  USING (public.has_permission('exhibitors:update'::character varying) OR public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('exhibitors:update'::character varying) OR public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Allow read all exhibitor_translations for editors" ON public.exhibitor_translations;
CREATE POLICY "Allow read all exhibitor_translations for editors"
  ON public.exhibitor_translations FOR SELECT TO authenticated
  USING (public.has_permission('exhibitors:create'::character varying) OR public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Allow modify news" ON public.news;
CREATE POLICY "Allow modify news"
  ON public.news FOR ALL TO authenticated
  USING (public.has_permission('news:update'::character varying) OR public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('news:update'::character varying) OR public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Allow modify news_translations" ON public.news_translations;
CREATE POLICY "Allow modify news_translations"
  ON public.news_translations FOR ALL TO authenticated
  USING (public.has_permission('news:update'::character varying) OR public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('news:update'::character varying) OR public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Allow read all news_translations for editors" ON public.news_translations;
CREATE POLICY "Allow read all news_translations for editors"
  ON public.news_translations FOR SELECT TO authenticated
  USING (public.has_permission('news:create'::character varying) OR public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Allow create page translations" ON public.page_translations;
CREATE POLICY "Allow create page translations"
  ON public.page_translations FOR INSERT TO authenticated
  WITH CHECK (public.has_permission('pages:create'::character varying) OR public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Allow update page translations" ON public.page_translations;
CREATE POLICY "Allow update page translations"
  ON public.page_translations FOR UPDATE TO authenticated
  USING (public.has_permission('pages:update'::character varying) OR public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('pages:update'::character varying) OR public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Allow read all page translations for editors" ON public.page_translations;
CREATE POLICY "Allow read all page translations for editors"
  ON public.page_translations FOR SELECT TO authenticated
  USING (public.has_permission('pages:create'::character varying) OR public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Allow read all event_translations for editors" ON public.event_translations;
CREATE POLICY "Allow read all event_translations for editors"
  ON public.event_translations FOR SELECT TO authenticated
  USING (public.has_permission('events:create'::character varying) OR public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Allow read audit_logs for admins" ON public.audit_logs;
CREATE POLICY "Allow read audit_logs for admins"
  ON public.audit_logs FOR SELECT TO authenticated
  USING (public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Allow read access to user_roles for own user or superadmin" ON public.user_roles;
CREATE POLICY "Allow read access to user_roles for own user or superadmin"
  ON public.user_roles FOR SELECT TO authenticated
  USING ((auth.uid() = user_id) OR public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Allow insert event_revisions for system" ON public.event_revisions;
CREATE POLICY "Allow insert event_revisions for system"
  ON public.event_revisions FOR INSERT TO authenticated
  WITH CHECK (public.has_permission('events:update'::character varying) OR public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Allow read event_revisions for editors" ON public.event_revisions;
CREATE POLICY "Allow read event_revisions for editors"
  ON public.event_revisions FOR SELECT TO authenticated
  USING (public.has_permission('events:update'::character varying) OR public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Allow insert exhibitor_revisions for system" ON public.exhibitor_revisions;
CREATE POLICY "Allow insert exhibitor_revisions for system"
  ON public.exhibitor_revisions FOR INSERT TO authenticated
  WITH CHECK (public.has_permission('exhibitors:update'::character varying) OR public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Allow read exhibitor_revisions for editors" ON public.exhibitor_revisions;
CREATE POLICY "Allow read exhibitor_revisions for editors"
  ON public.exhibitor_revisions FOR SELECT TO authenticated
  USING (public.has_permission('exhibitors:update'::character varying) OR public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Allow insert news_revisions for system" ON public.news_revisions;
CREATE POLICY "Allow insert news_revisions for system"
  ON public.news_revisions FOR INSERT TO authenticated
  WITH CHECK (public.has_permission('news:update'::character varying) OR public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Allow read news_revisions for editors" ON public.news_revisions;
CREATE POLICY "Allow read news_revisions for editors"
  ON public.news_revisions FOR SELECT TO authenticated
  USING (public.has_permission('news:update'::character varying) OR public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Allow insert page revisions for system" ON public.page_revisions;
CREATE POLICY "Allow insert page revisions for system"
  ON public.page_revisions FOR INSERT TO authenticated
  WITH CHECK (public.has_permission('pages:update'::character varying) OR public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Allow read page revisions for editors" ON public.page_revisions;
CREATE POLICY "Allow read page revisions for editors"
  ON public.page_revisions FOR SELECT TO authenticated
  USING (public.has_permission('pages:update'::character varying) OR public.has_permission('system:admin'::character varying));

-- 4. Replace permissive ALL TO public CMS policies with authenticated + system:admin
DROP POLICY IF EXISTS "Public full access for events" ON public.events;
CREATE POLICY "CMS full access for events"
  ON public.events FOR ALL TO authenticated
  USING (public.has_permission('events:update'::character varying) OR public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('events:create'::character varying) OR public.has_permission('events:update'::character varying) OR public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Public full access for event_translations" ON public.event_translations;
CREATE POLICY "CMS full access for event_translations"
  ON public.event_translations FOR ALL TO authenticated
  USING (public.has_permission('events:update'::character varying) OR public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('events:create'::character varying) OR public.has_permission('events:update'::character varying) OR public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Public full access for pages" ON public.pages;
CREATE POLICY "CMS full access for pages"
  ON public.pages FOR ALL TO authenticated
  USING (public.has_permission('pages:update'::character varying) OR public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('pages:create'::character varying) OR public.has_permission('pages:update'::character varying) OR public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Public full access for page_translations" ON public.page_translations;
CREATE POLICY "CMS full access for page_translations"
  ON public.page_translations FOR ALL TO authenticated
  USING (public.has_permission('pages:update'::character varying) OR public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('pages:create'::character varying) OR public.has_permission('pages:update'::character varying) OR public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Public full access for hero_campaigns" ON public.hero_campaigns;
CREATE POLICY "CMS full access for hero_campaigns"
  ON public.hero_campaigns FOR ALL TO authenticated
  USING (public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Public full access for hero_campaign_translations" ON public.hero_campaign_translations;
CREATE POLICY "CMS full access for hero_campaign_translations"
  ON public.hero_campaign_translations FOR ALL TO authenticated
  USING (public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Public full access for exhibitor_settings" ON public.exhibitor_settings;
CREATE POLICY "CMS full access for exhibitor_settings"
  ON public.exhibitor_settings FOR ALL TO authenticated
  USING (public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Public full access for exhibitor_settings_translations" ON public.exhibitor_settings_translations;
CREATE POLICY "CMS full access for exhibitor_settings_translations"
  ON public.exhibitor_settings_translations FOR ALL TO authenticated
  USING (public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Admins can manage news" ON public.news;
DROP POLICY IF EXISTS "Admins can manage news translations" ON public.news_translations;

DROP POLICY IF EXISTS "Admin full access for public_documents" ON public.public_documents;
CREATE POLICY "CMS full access for public_documents"
  ON public.public_documents FOR ALL TO authenticated
  USING (public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Public full access for exhibitor_applications" ON public.exhibitor_applications;
CREATE POLICY "CMS full access for exhibitor_applications"
  ON public.exhibitor_applications FOR ALL TO authenticated
  USING (public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('system:admin'::character varying));

-- Preserve public read for exhibitor self-service dashboard (/izlagaci/dashboard/$id) while restricting writes
DROP POLICY IF EXISTS "Admin full access exhibitor_promo_materials" ON public.exhibitor_promo_materials;
DROP POLICY IF EXISTS "Public read exhibitor_promo_materials" ON public.exhibitor_promo_materials;
CREATE POLICY "Public read exhibitor_promo_materials"
  ON public.exhibitor_promo_materials FOR SELECT TO public
  USING (true);
CREATE POLICY "CMS manage exhibitor_promo_materials"
  ON public.exhibitor_promo_materials FOR ALL TO authenticated
  USING (public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "Public full access for visitor_accreditations" ON public.visitor_accreditations;
CREATE POLICY "CMS manage visitor_accreditations"
  ON public.visitor_accreditations FOR ALL TO authenticated
  USING (public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "CMS full access for site_settings" ON public.site_settings;
CREATE POLICY "CMS full access for site_settings"
  ON public.site_settings FOR ALL TO authenticated
  USING (public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "CMS full access for partners" ON public.partners;
CREATE POLICY "CMS full access for partners"
  ON public.partners FOR ALL TO authenticated
  USING (public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "CMS full access for gallery_albums" ON public.gallery_albums;
CREATE POLICY "CMS full access for gallery_albums"
  ON public.gallery_albums FOR ALL TO authenticated
  USING (public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "CMS full access for gallery_images" ON public.gallery_images;
CREATE POLICY "CMS full access for gallery_images"
  ON public.gallery_images FOR ALL TO authenticated
  USING (public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "CMS full access for cms_categories" ON public.cms_categories;
CREATE POLICY "CMS full access for cms_categories"
  ON public.cms_categories FOR ALL TO authenticated
  USING (public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "CMS full access contact_inquiries" ON public.contact_inquiries;
CREATE POLICY "CMS full access contact_inquiries"
  ON public.contact_inquiries FOR ALL TO authenticated
  USING (public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "CMS full access space_rental_inquiries" ON public.space_rental_inquiries;
CREATE POLICY "CMS full access space_rental_inquiries"
  ON public.space_rental_inquiries FOR ALL TO authenticated
  USING (public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('system:admin'::character varying));

DROP POLICY IF EXISTS "CMS full access newsletter_subscribers" ON public.newsletter_subscribers;
CREATE POLICY "CMS full access newsletter_subscribers"
  ON public.newsletter_subscribers FOR ALL TO authenticated
  USING (public.has_permission('system:admin'::character varying))
  WITH CHECK (public.has_permission('system:admin'::character varying));

-- 5. Fix mutable search_path warnings on public functions
ALTER FUNCTION public.update_updated_at_column() SET search_path = public;
ALTER FUNCTION public.save_page_revision() SET search_path = public;
ALTER FUNCTION public.save_exhibitor_revision() SET search_path = public;
ALTER FUNCTION public.save_event_revision() SET search_path = public;
ALTER FUNCTION public.save_news_revision() SET search_path = public;
ALTER FUNCTION public.has_permission(character varying) SET search_path = public;

-- 6. Revoke anon execution on SECURITY DEFINER functions
REVOKE EXECUTE ON FUNCTION public.has_permission(character varying) FROM anon;
REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM anon;
REVOKE EXECUTE ON FUNCTION public.save_event_revision() FROM anon;
REVOKE EXECUTE ON FUNCTION public.save_exhibitor_revision() FROM anon;
REVOKE EXECUTE ON FUNCTION public.save_news_revision() FROM anon;
REVOKE EXECUTE ON FUNCTION public.save_page_revision() FROM anon;

NOTIFY pgrst, 'reload schema';
