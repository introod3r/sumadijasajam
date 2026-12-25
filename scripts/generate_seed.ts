import { writeFileSync } from 'fs';
import { resolve } from 'path';
import { events } from '../src/data/events';

function escapeSql(str: string | null | undefined) {
  if (!str) return 'NULL';
  return "'" + str.replace(/'/g, "''") + "'";
}

function escapeJson(obj: any) {
  if (!obj) return "'[]'::jsonb";
  return "'" + JSON.stringify(obj).replace(/'/g, "''") + "'::jsonb";
}

let sql = `-- Auto-generated seed from events.ts\n\n`;

for (const e of events) {
  const eventId = `uuid_generate_v4()`;
  
  // Format dates properly
  let sd = e.startDate ? escapeSql(e.startDate) : 'NULL';
  let ed = e.endDate ? escapeSql(e.endDate) : 'NULL';

  sql += `
DO $$
DECLARE
  v_event_id UUID;
BEGIN
  INSERT INTO public.events (slug, category, status, start_date, end_date, date_confirmed, location, hall, organizer, featured)
  VALUES (
    ${escapeSql(e.slug)}, 
    ${escapeSql(e.category)}, 
    ${escapeSql(e.status)}, 
    ${sd}, 
    ${ed}, 
    ${e.dateConfirmed ? 'true' : 'false'}, 
    ${escapeSql(e.location)}, 
    ${escapeSql(e.hall)}, 
    ${escapeSql(e.organizer)}, 
    ${e.featured ? 'true' : 'false'}
  ) RETURNING id INTO v_event_id;

  INSERT INTO public.event_translations (event_id, language_code, status, title, excerpt, description_blocks, program, documents)
  VALUES (
    v_event_id,
    'sr-Latn',
    'PUBLISHED',
    ${escapeSql(e.title)},
    ${escapeSql(e.excerpt)},
    ${escapeJson(e.description || [])},
    ${escapeJson(e.program || [])},
    ${escapeJson(e.documents || [])}
  );
END $$;
`;
}

writeFileSync(resolve(__dirname, '../supabase/seed_events.sql'), sql);
console.log('Seed SQL generated.');
