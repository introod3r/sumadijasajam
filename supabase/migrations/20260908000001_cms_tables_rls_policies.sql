-- Migration: Allow full access for CMS admin operations on public tables
-- Hero campaigns policies
DROP POLICY IF EXISTS "Auth full access for hero_campaigns" ON hero_campaigns;
DROP POLICY IF EXISTS "Public full access for hero_campaigns" ON hero_campaigns;
CREATE POLICY "Public full access for hero_campaigns" ON hero_campaigns FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Auth full access for hero_campaign_translations" ON hero_campaign_translations;
DROP POLICY IF EXISTS "Public full access for hero_campaign_translations" ON hero_campaign_translations;
CREATE POLICY "Public full access for hero_campaign_translations" ON hero_campaign_translations FOR ALL TO public USING (true) WITH CHECK (true);

-- Exhibitor settings policies
DROP POLICY IF EXISTS "Auth full access for exhibitor_settings" ON exhibitor_settings;
DROP POLICY IF EXISTS "Public full access for exhibitor_settings" ON exhibitor_settings;
CREATE POLICY "Public full access for exhibitor_settings" ON exhibitor_settings FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Auth full access for exhibitor_settings_translations" ON exhibitor_settings_translations;
DROP POLICY IF EXISTS "Public full access for exhibitor_settings_translations" ON exhibitor_settings_translations;
CREATE POLICY "Public full access for exhibitor_settings_translations" ON exhibitor_settings_translations FOR ALL TO public USING (true) WITH CHECK (true);

-- Exhibitor applications policies
DROP POLICY IF EXISTS "Admin full access for exhibitor_applications" ON exhibitor_applications;
DROP POLICY IF EXISTS "Public full access for exhibitor_applications" ON exhibitor_applications;
CREATE POLICY "Public full access for exhibitor_applications" ON exhibitor_applications FOR ALL TO public USING (true) WITH CHECK (true);

-- Visitor accreditations policies
DROP POLICY IF EXISTS "Admin full access for visitor_accreditations" ON visitor_accreditations;
DROP POLICY IF EXISTS "Public full access for visitor_accreditations" ON visitor_accreditations;
CREATE POLICY "Public full access for visitor_accreditations" ON visitor_accreditations FOR ALL TO public USING (true) WITH CHECK (true);

-- Events policies
DROP POLICY IF EXISTS "Allow modify events" ON events;
DROP POLICY IF EXISTS "Public full access for events" ON events;
CREATE POLICY "Public full access for events" ON events FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow modify event_translations" ON event_translations;
DROP POLICY IF EXISTS "Public full access for event_translations" ON event_translations;
CREATE POLICY "Public full access for event_translations" ON event_translations FOR ALL TO public USING (true) WITH CHECK (true);

-- Pages policies
DROP POLICY IF EXISTS "Allow create pages" ON pages;
DROP POLICY IF EXISTS "Allow update pages" ON pages;
DROP POLICY IF EXISTS "Public full access for pages" ON pages;
CREATE POLICY "Public full access for pages" ON pages FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow create page_translations" ON page_translations;
DROP POLICY IF EXISTS "Allow update page_translations" ON page_translations;
DROP POLICY IF EXISTS "Public full access for page_translations" ON page_translations;
CREATE POLICY "Public full access for page_translations" ON page_translations FOR ALL TO public USING (true) WITH CHECK (true);
