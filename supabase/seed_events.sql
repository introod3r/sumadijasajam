-- Auto-generated seed from events.ts


DO $$
DECLARE
  v_event_id UUID;
BEGIN
  INSERT INTO public.events (slug, category, status, start_date, end_date, date_confirmed, location, hall, organizer, featured)
  VALUES (
    'sajam-vencanja-2026', 
    'kultura', 
    'najava', 
    '2026-02-06', 
    '2026-02-08', 
    true, 
    'Šumadija sajam, Kragujevac', 
    'Hala A', 
    'Šumadija sajam', 
    false
  ) RETURNING id INTO v_event_id;

  INSERT INTO public.event_translations (event_id, language_code, status, title, excerpt, description_blocks, program, documents)
  VALUES (
    v_event_id,
    'sr-Latn',
    'PUBLISHED',
    'Sajam venčanja',
    'Ponuda salona, dekoratera, fotografa i ugostitelja na jednom mestu, uoči sezone venčanja.',
    '["Sajam venčanja okuplja izlagače iz oblasti svadbene ponude — salone venčanica, dekoratere, fotografe, ugostiteljske objekte i muzičke izvođače.","Manifestacija je namenjena parovima u pripremi venčanja, kao i profesionalcima u industriji događaja."]'::jsonb,
    '[]'::jsonb,
    '[]'::jsonb
  );
END $$;

DO $$
DECLARE
  v_event_id UUID;
BEGIN
  INSERT INTO public.events (slug, category, status, start_date, end_date, date_confirmed, location, hall, organizer, featured)
  VALUES (
    'sajam-sporta-2026', 
    'sport', 
    'najava', 
    '2026-02-28', 
    '2026-02-28', 
    true, 
    'Šumadija sajam, Kragujevac', 
    'Hala B', 
    'Šumadija sajam', 
    false
  ) RETURNING id INTO v_event_id;

  INSERT INTO public.event_translations (event_id, language_code, status, title, excerpt, description_blocks, program, documents)
  VALUES (
    v_event_id,
    'sr-Latn',
    'PUBLISHED',
    'Sajam sporta',
    'Jednodnevna manifestacija posvećena sportskim klubovima, opremi i rekreaciji u Šumadiji.',
    '["Sajam sporta predstavlja sportske klubove, škole sporta i proizvođače opreme sa područja centralne Srbije.","Program uključuje demonstracije i otvorene termine za decu i mlade."]'::jsonb,
    '[]'::jsonb,
    '[]'::jsonb
  );
END $$;

DO $$
DECLARE
  v_event_id UUID;
BEGIN
  INSERT INTO public.events (slug, category, status, start_date, end_date, date_confirmed, location, hall, organizer, featured)
  VALUES (
    'sajam-namestaja-2026', 
    'privreda', 
    'najava', 
    '2026-03-28', 
    '2026-04-05', 
    true, 
    'Šumadija sajam, Kragujevac', 
    'Hala A i Hala B', 
    'Šumadija sajam', 
    false
  ) RETURNING id INTO v_event_id;

  INSERT INTO public.event_translations (event_id, language_code, status, title, excerpt, description_blocks, program, documents)
  VALUES (
    v_event_id,
    'sr-Latn',
    'PUBLISHED',
    'Sajam nameštaja',
    'Najduža manifestacija u kalendaru — proizvođači nameštaja, enterijera i opreme za dom.',
    '["Sajam nameštaja traje devet dana i pokriva kompletan zatvoreni izlagački prostor.","Namenjen je proizvođačima nameštaja, salonima enterijera, kao i pratećoj industriji opreme za dom."]'::jsonb,
    '[]'::jsonb,
    '[]'::jsonb
  );
END $$;

DO $$
DECLARE
  v_event_id UUID;
BEGIN
  INSERT INTO public.events (slug, category, status, start_date, end_date, date_confirmed, location, hall, organizer, featured)
  VALUES (
    'sajam-hortikulture-2026', 
    'poljoprivreda', 
    'najava', 
    '2026-04-24', 
    '2026-04-26', 
    true, 
    'Šumadija sajam, Kragujevac', 
    'Otvoreni prostor', 
    'Šumadija sajam', 
    false
  ) RETURNING id INTO v_event_id;

  INSERT INTO public.event_translations (event_id, language_code, status, title, excerpt, description_blocks, program, documents)
  VALUES (
    v_event_id,
    'sr-Latn',
    'PUBLISHED',
    'Sajam hortikulture',
    'Rasadnici, cvećare i oprema za uređenje bašte na otvorenom delu sajamskog prostora.',
    '["Prolećna manifestacija posvećena hortikulturi, uređenju bašta i pejzažnoj arhitekturi.","Izlaganje se pretežno odvija na otvorenom prostoru."]'::jsonb,
    '[]'::jsonb,
    '[]'::jsonb
  );
END $$;

DO $$
DECLARE
  v_event_id UUID;
BEGIN
  INSERT INTO public.events (slug, category, status, start_date, end_date, date_confirmed, location, hall, organizer, featured)
  VALUES (
    'sajam-knjiga-2026', 
    'kultura', 
    'najava', 
    '2026-05-20', 
    '2026-05-24', 
    true, 
    'Pešačka zona, Kragujevac', 
    'Pešačka zona', 
    'Šumadija sajam', 
    false
  ) RETURNING id INTO v_event_id;

  INSERT INTO public.event_translations (event_id, language_code, status, title, excerpt, description_blocks, program, documents)
  VALUES (
    v_event_id,
    'sr-Latn',
    'PUBLISHED',
    'Sajam knjiga',
    'Izdavači i knjižare u pešačkoj zoni Kragujevca, uz prateći književni program.',
    '["Sajam knjiga se održava u pešačkoj zoni Kragujevca, u saradnji sa izdavačima i gradskim kulturnim institucijama.","Prateći program obuhvata promocije izdanja i književne susrete."]'::jsonb,
    '[]'::jsonb,
    '[]'::jsonb
  );
END $$;

DO $$
DECLARE
  v_event_id UUID;
BEGIN
  INSERT INTO public.events (slug, category, status, start_date, end_date, date_confirmed, location, hall, organizer, featured)
  VALUES (
    'medjunarodni-sajam-lova-ribolova-2026', 
    'turizam', 
    'najava', 
    '2026-05-28', 
    '2026-05-31', 
    true, 
    'Šumadija sajam, Kragujevac', 
    'Hala A i otvoreni prostor', 
    'Šumadija sajam', 
    false
  ) RETURNING id INTO v_event_id;

  INSERT INTO public.event_translations (event_id, language_code, status, title, excerpt, description_blocks, program, documents)
  VALUES (
    v_event_id,
    'sr-Latn',
    'PUBLISHED',
    '16. Međunarodni sajam lova, ribolova i lovnog turizma',
    'Međunarodna manifestacija posvećena lovstvu, ribolovu i turističkoj ponudi zaštićenih područja.',
    '["Jedna od najdužih tradicija u kalendaru Šumadija sajma, sa učešćem izlagača iz zemlje i inostranstva.","Program obuhvata lovnu i ribolovnu opremu, lovni turizam, udruženja i institucije iz oblasti zaštite prirode."]'::jsonb,
    '[]'::jsonb,
    '[]'::jsonb
  );
END $$;

DO $$
DECLARE
  v_event_id UUID;
BEGIN
  INSERT INTO public.events (slug, category, status, start_date, end_date, date_confirmed, location, hall, organizer, featured)
  VALUES (
    'sajam-inovacija-2026', 
    'tehnologija', 
    'najava', 
    '2026-06-04', 
    '2026-06-04', 
    true, 
    'Šumadija sajam, Kragujevac', 
    'Kongresna sala', 
    'Šumadija sajam', 
    false
  ) RETURNING id INTO v_event_id;

  INSERT INTO public.event_translations (event_id, language_code, status, title, excerpt, description_blocks, program, documents)
  VALUES (
    v_event_id,
    'sr-Latn',
    'PUBLISHED',
    'Sajam inovacija',
    'Jednodnevni pregled inovacija, patenata i tehnoloških rešenja iz regiona.',
    '["Sajam inovacija okuplja istraživačke timove, startapove i tehnološke kompanije.","Manifestacija se realizuje u saradnji sa obrazovnim i privrednim institucijama."]'::jsonb,
    '[]'::jsonb,
    '[]'::jsonb
  );
END $$;

DO $$
DECLARE
  v_event_id UUID;
BEGIN
  INSERT INTO public.events (slug, category, status, start_date, end_date, date_confirmed, location, hall, organizer, featured)
  VALUES (
    'sumadijski-sajam-poljoprivrede-2026', 
    'poljoprivreda', 
    'uskoro', 
    '2026-09-03', 
    '2026-09-06', 
    true, 
    'Šumadija sajam, Kragujevac', 
    'Hala A, Hala B i otvoreni prostor', 
    'Šumadija sajam', 
    true
  ) RETURNING id INTO v_event_id;

  INSERT INTO public.event_translations (event_id, language_code, status, title, excerpt, description_blocks, program, documents)
  VALUES (
    v_event_id,
    'sr-Latn',
    'PUBLISHED',
    'Šumadijski sajam poljoprivrede',
    'Centralna manifestacija godine — mehanizacija, stočarstvo, voćarstvo i prehrambena industrija.',
    '["Šumadijski sajam poljoprivrede je najveća manifestacija u kalendaru Šumadija sajma i okuplja izlagače iz oblasti poljoprivredne mehanizacije, stočarstva, voćarstva, ratarstva i prehrambene industrije.","Uz izložbeni deo, program obuhvata stručne skupove, prezentacije proizvođača i susrete sa institucijama iz oblasti poljoprivrede.","Manifestacija se odvija u zatvorenom izlagačkom prostoru i na otvorenim platoima sajamskog kompleksa."]'::jsonb,
    '[{"day":"03. septembar","time":"10.00","title":"Svečano otvaranje","description":"Otvaranje manifestacije uz obraćanje organizatora i predstavnika institucija."},{"day":"04. septembar","time":"11.00","title":"Stručni skup: mehanizacija i digitalizacija u ratarstvu"},{"day":"05. septembar","time":"12.00","title":"Prezentacije izlagača","description":"Predstavljanje proizvodnih programa u okviru izložbenih prostora."},{"day":"06. septembar","time":"16.00","title":"Zatvaranje manifestacije"}]'::jsonb,
    '[{"title":"Prijava za učešće","category":"prijava","fileUrl":"#","updatedAt":"2026-01-15"},{"title":"Cenovnik izlagačkog prostora","category":"cenovnik","fileUrl":"#","updatedAt":"2026-01-15"},{"title":"Tehnički uslovi izlaganja","category":"tehnicko","fileUrl":"#","updatedAt":"2026-01-15"}]'::jsonb
  );
END $$;

DO $$
DECLARE
  v_event_id UUID;
BEGIN
  INSERT INTO public.events (slug, category, status, start_date, end_date, date_confirmed, location, hall, organizer, featured)
  VALUES (
    'see-invest-expo-2026', 
    'konferencija', 
    'najava', 
    '2026-09-24', 
    '2026-09-25', 
    false, 
    'Šumadija sajam, Kragujevac', 
    'Kongresna sala', 
    'Šumadija sajam', 
    false
  ) RETURNING id INTO v_event_id;

  INSERT INTO public.event_translations (event_id, language_code, status, title, excerpt, description_blocks, program, documents)
  VALUES (
    v_event_id,
    'sr-Latn',
    'PUBLISHED',
    'SEE Invest Expo',
    'Poslovni skup posvećen investicijama i privrednoj saradnji u jugoistočnoj Evropi.',
    '["SEE Invest Expo je poslovna manifestacija namenjena investitorima, lokalnim samoupravama i privrednim komorama.","Termin manifestacije se potvrđuje sa partnerskim institucijama."]'::jsonb,
    '[]'::jsonb,
    '[]'::jsonb
  );
END $$;

DO $$
DECLARE
  v_event_id UUID;
BEGIN
  INSERT INTO public.events (slug, category, status, start_date, end_date, date_confirmed, location, hall, organizer, featured)
  VALUES (
    'sajam-komunalne-opreme-komdel-2026', 
    'privreda', 
    'najava', 
    '2026-10-14', 
    '2026-10-16', 
    true, 
    'Šumadija sajam, Kragujevac', 
    'Hala B i otvoreni prostor', 
    'Šumadija sajam', 
    false
  ) RETURNING id INTO v_event_id;

  INSERT INTO public.event_translations (event_id, language_code, status, title, excerpt, description_blocks, program, documents)
  VALUES (
    v_event_id,
    'sr-Latn',
    'PUBLISHED',
    'Sajam komunalne opreme „Komdel”',
    'Specijalizovani sajam komunalne opreme, vozila i usluga za javna komunalna preduzeća.',
    '["Komdel okuplja proizvođače i distributere komunalne opreme, vozila i sistema za upravljanje otpadom.","Ciljna publika su javna komunalna preduzeća, lokalne samouprave i privatni operateri."]'::jsonb,
    '[]'::jsonb,
    '[]'::jsonb
  );
END $$;

DO $$
DECLARE
  v_event_id UUID;
BEGIN
  INSERT INTO public.events (slug, category, status, start_date, end_date, date_confirmed, location, hall, organizer, featured)
  VALUES (
    'sajam-obrazovanja-i-stipendija-2026', 
    'obrazovanje', 
    'najava', 
    '2026-11-05', 
    '2026-11-07', 
    true, 
    'Šumadija sajam, Kragujevac', 
    'Hala A', 
    'Šumadija sajam', 
    false
  ) RETURNING id INTO v_event_id;

  INSERT INTO public.event_translations (event_id, language_code, status, title, excerpt, description_blocks, program, documents)
  VALUES (
    v_event_id,
    'sr-Latn',
    'PUBLISHED',
    'Sajam obrazovanja i stipendija',
    'Fakulteti, srednje škole i stipendijski programi predstavljaju se učenicima i studentima.',
    '["Manifestacija je namenjena učenicima završnih razreda, studentima i roditeljima.","Izlagači su obrazovne ustanove, stipendijski fondovi i institucije koje podržavaju obrazovanje."]'::jsonb,
    '[]'::jsonb,
    '[]'::jsonb
  );
END $$;
