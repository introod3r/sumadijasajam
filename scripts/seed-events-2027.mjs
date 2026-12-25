import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.VITE_SUPABASE_SERVICE_ROLE_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY ||
  process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials. Run with: node --env-file=.env scripts/seed-events-2027.mjs");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const EVENTS_2027 = [
  {
    slug: "sajam-vencanja-2027",
    category: "kultura",
    status: "uskoro",
    start_date: "2027-02-05",
    end_date: "2027-02-07",
    date_confirmed: true,
    location: "Šumadija sajam, Kragujevac",
    hall: "Hala A",
    organizer: "Šumadija sajam",
    featured: false,
    image_id: "https://s3.sumadijasajam.rs/wp-media/2026/02/22233853/LAKI5255.jpg",
    title: "Sajam venčanja",
    excerpt:
      "Tradicionalna manifestacija posvećena organizaciji venčanja — saloni venčanica i odela, dekorateri, fotografi, zlatare i ugostitelji na jednom mestu.",
    description_blocks: [
      "Sajam venčanja na Šumadija sajmu tradicionalno otvara sajamsku sezonu i okuplja brojne izlagače iz oblasti svadbene ponude — salone venčanica i svečanih odela, dekoratere, cvećare, fotografe, zlatare, poslastičarnice, restorane i muzičke izvođače.",
      "Buduće mladence i goste očekuju modne revije, prezentacije novih kolekcija, sajamski popusti i stručni saveti za planiranje svadbenih i porodičnih proslava.",
    ],
    program: [
      { day: "05. februar", time: "12.00", title: "Svečano otvaranje sajma", description: "Otvaranje manifestacije i modna revija svečanih kolekcija." },
      { day: "06. februar", time: "13.00", title: "Prezentacije izlagača i nagradna izvlačenja" },
      { day: "07. februar", time: "18.00", title: "Završna revija i zatvaranje sajma" },
    ],
  },
  {
    slug: "sajam-sporta-2027",
    category: "sport",
    status: "najava",
    start_date: "2027-03-05",
    end_date: "2027-03-05",
    date_confirmed: true,
    location: "Šumadija sajam, Kragujevac",
    hall: "Hala B",
    organizer: "Šumadija sajam",
    featured: false,
    image_id: "https://s3.sumadijasajam.rs/wp-media/2025/02/22223702/LAKI0008.jpg",
    title: "Sajam sporta",
    excerpt:
      "Jednodnevna manifestacija „Moj grad. Moj klub“ posvećena sportskim klubovima, savezima, školama sporta i sportskoj opremi.",
    description_blocks: [
      "Pod parolom „Moj grad. Moj klub“, Sajam sporta okuplja kragujevačke i regionalne sportske klubove, gradske sportske saveze, škole sporta i proizvođače sportske opreme.",
      "Posetiocima svih uzrasta namenjene su javne demonstracije sportskih disciplina, prezentacije trening programa i direktni susreti sa trenerima i sportistima, uz besplatan ulaz.",
    ],
    program: [
      { day: "05. mart", time: "10.00", title: "Otvaranje sajma i predstavljanje klubova" },
      { day: "05. mart", time: "12.00", title: "Demonstracije borilačkih i timskih sportova" },
    ],
  },
  {
    slug: "sajam-obrazovanja-2027",
    category: "obrazovanje",
    status: "najava",
    start_date: "2027-03-19",
    end_date: "2027-03-19",
    date_confirmed: true,
    location: "Šumadija sajam, Kragujevac",
    hall: "Hala A",
    organizer: "Šumadija sajam",
    featured: false,
    image_id: "https://s3.sumadijasajam.rs/wp-media/2024/10/22221726/IMG_0074.jpg",
    title: "Sajam obrazovanja",
    excerpt:
      "Fakulteti, visoke i srednje škole, programi stipendiranja i profesionalna orijentacija za učenike i buduće studente.",
    description_blocks: [
      "Sajam obrazovanja pruža učenicima završnih razreda osnovnih i srednjih škola, studentima i roditeljima direktan uvid u upisne kvote, studijske programe i mogućnosti stipendiranja.",
      "Na manifestaciji učestvuju univerziteti, fakulteti, srednje stručne škole i institucije koje podržavaju obrazovanje i karijerno savetovanje mladih.",
    ],
    program: [
      { day: "19. mart", time: "10.00", title: "Otvaranje sajma i prezentacije fakulteta" },
      { day: "19. mart", time: "13.00", title: "Radionice za profesionalnu orijentaciju" },
    ],
  },
  {
    slug: "sajam-namestaja-2027",
    category: "privreda",
    status: "najava",
    start_date: "2027-03-27",
    end_date: "2027-04-04",
    date_confirmed: true,
    location: "Šumadija sajam, Kragujevac",
    hall: "Hala A i Hala B",
    organizer: "Šumadija sajam",
    featured: false,
    image_id: "https://s3.sumadijasajam.rs/wp-media/2026/03/27083828/IMG_1329.jpg",
    title: "Sajam nameštaja",
    excerpt:
      "Najduža prodajna manifestacija u kalendaru — domaći i regionalni proizvođači nameštaja, enterijera i opreme za dom.",
    description_blocks: [
      "Prodajni sajam nameštaja tradicionalno traje devet dana i zauzima kompletan zatvoreni izlagački prostor Šumadija sajma.",
      "Posetioci mogu da uporede ponudu proizvođača tapaciranog i pločastog nameštaja, kuhinja, dušeka i dekoracije enterijera, uz sajamske popuste i besplatan ulaz.",
    ],
    program: [
      { day: "27. mart", time: "10.00", title: "Otvaranje 19. Prodajnog sajma nameštaja" },
      { day: "27. mart — 04. april", time: "10.00—20.00", title: "Izložbeni i prodajni program u Hali A i Hali B" },
    ],
  },
  {
    slug: "sajam-hortikulture-2027",
    category: "poljoprivreda",
    status: "najava",
    start_date: "2027-04-23",
    end_date: "2027-04-25",
    date_confirmed: true,
    location: "Šumadija sajam, Kragujevac",
    hall: "Otvoreni prostor",
    organizer: "Šumadija sajam",
    featured: false,
    image_id: "https://s3.sumadijasajam.rs/wp-media/2026/04/24134230/673130448_18318597619283873_3434997968879485603_n.jpg",
    title: "Sajam hortikulture",
    excerpt:
      "Rasadnici, proizvođači cveća i ukrasnog bilja, baštenski nameštaj i oprema za uređenje dvorišta na otvorenom platou.",
    description_blocks: [
      "Prolećni Sajam hortikulture na otvorenom prostoru Šumadija sajma okuplja rasadnike, cvećare, proizvođače sadnog materijala, supstrata i baštenske opreme iz cele Srbije.",
      "Manifestacija nudi bogat izbor sezonskog cveća, četinara, ukrasnog šiblja, kao i savete stručnjaka za pejzažnu arhitekturu i uređenje vrtova.",
    ],
    program: [],
  },
  {
    slug: "sajam-knjiga-2027",
    category: "kultura",
    status: "najava",
    start_date: "2027-05-17",
    end_date: "2027-05-21",
    date_confirmed: true,
    location: "Pešačka zona, Kragujevac",
    hall: "Trg vojvode Radomira Putnika",
    organizer: "Šumadija sajam",
    featured: false,
    image_id: "https://s3.sumadijasajam.rs/wp-media/2025/05/22224359/IMG_0648.jpg",
    title: "Sajam knjiga",
    excerpt:
      "Manifestacija „Književna zona“ u centru Kragujevca — izdavačke kuće, knjižare, promocije knjiga i susreti sa autorima.",
    description_blocks: [
      "Sajam knjiga se tradicionalno održava na otvorenom u pešačkoj zoni Kragujevca u saradnji sa domaćim izdavačima i gradskim kulturnim institucijama.",
      "Pored bogate ponude beletristike, stručne literature i izdanja za decu, program obuhvata književne večeri, potpisivanje knjiga i razgovore sa piscima.",
    ],
    program: [],
  },
  {
    slug: "medjunarodni-sajam-lova-ribolova-2027",
    category: "turizam",
    status: "najava",
    start_date: "2027-05-27",
    end_date: "2027-05-30",
    date_confirmed: true,
    location: "Šumadija sajam, Kragujevac",
    hall: "Hala A i otvoreni prostor",
    organizer: "Šumadija sajam",
    featured: false,
    image_id: "https://s3.sumadijasajam.rs/wp-media/2026/05/26114908/IMG_1441.JPG",
    title: "Međunarodni sajam lova, ribolova i lovnog turizma",
    excerpt:
      "Tradicionalni „Kraguj M“ okuplja proizvođače i distributere lovne i ribolovačke opreme, udruženja i institucije zaštite prirode.",
    description_blocks: [
      "Međunarodni sajam lova, ribolova i lovnog turizma „Kraguj M“ predstavlja jednu od manifestacija sa najdužom tradicijom na Šumadija sajmu.",
      "Izlagački program obuhvata lovačku i ribolovačku opremu, optiku, terenska vozila, lovačka društva i turističku ponudu lovišta, uz prateće stručne tribine i takmičenja.",
    ],
    program: [],
  },
  {
    slug: "sumadijski-sajam-poljoprivrede-2027",
    category: "poljoprivreda",
    status: "najava",
    start_date: "2027-09-10",
    end_date: "2027-09-12",
    date_confirmed: true,
    location: "Šumadija sajam, Kragujevac",
    hall: "Hala A, Hala B i otvoreni prostor",
    organizer: "Šumadija sajam",
    featured: true,
    image_id: "https://s3.sumadijasajam.rs/wp-media/2026/09/04082556/poljo26_1.jpg",
    title: "Šumadijski sajam poljoprivrede",
    excerpt:
      "Centralna manifestacija godine — poljoprivredna mehanizacija, stočarstvo, voćarstvo, prehrambena industrija i stručni skupovi.",
    description_blocks: [
      "Šumadijski sajam poljoprivrede je najveća i najznačajnija smotra agrara u centralnoj Srbiji, koja okuplja izlagače iz oblasti poljoprivredne mehanizacije, stočarstva, voćarstva, ratarstva i prehrambene industrije.",
      "Uz izložbe grla i savremene mehanizacije na zatvorenom i otvorenom prostoru, manifestaciju prate stručna savetovanja, prezentacije subvencija i susreti poljoprivrednika sa institucijama.",
    ],
    program: [
      { day: "10. septembar", time: "10.00", title: "Svečano otvaranje 23. Šumadijskog sajma poljoprivrede" },
      { day: "11. septembar", time: "11.00", title: "Stručni skupovi i izložba stoke" },
      { day: "12. septembar", time: "16.00", title: "Dodela priznanja i zatvaranje sajma" },
    ],
  },
  {
    slug: "sajam-komunalne-opreme-komdel-2027",
    category: "privreda",
    status: "najava",
    start_date: "2027-10-13",
    end_date: "2027-10-15",
    date_confirmed: true,
    location: "Šumadija sajam, Kragujevac",
    hall: "Hala B i otvoreni prostor",
    organizer: "Šumadija sajam",
    featured: false,
    image_id: "https://s3.sumadijasajam.rs/wp-media/2026/11/18142919/907371289_18352803742283873_1176109974024303945_n-advmo-2354020918f4.jpg",
    title: "Međunarodni sajam komunalne opreme „Komdel”",
    excerpt:
      "Specijalizovani sajam komunalne opreme, vozila i tehnologija za javna komunalna preduzeća i lokalne samouprave.",
    description_blocks: [
      "U saradnji sa Poslovnim udruženjem komunalnih preduzeća KOMDEL, Privrednom komorom Srbije i JKP Šumadija, sajam okuplja proizvođače i uvoznike komunalnih vozila, mehanizacije i opreme za upravljanje otpadom.",
      "Tokom tri sajamska dana održavaju se okrugli stolovi, tematske rasprave i prezentacije savremenih komunalnih rešenja.",
    ],
    program: [],
  },
  {
    slug: "sajam-turizma-i-seoskog-turizma-2027",
    category: "turizam",
    status: "najava",
    start_date: "2027-11-05",
    end_date: "2027-11-07",
    date_confirmed: true,
    location: "Šumadija sajam, Kragujevac",
    hall: "Hala A",
    organizer: "Šumadija sajam",
    featured: false,
    image_id: "https://s3.sumadijasajam.rs/wp-media/2026/11/09140006/890616612_18350638597283873_1992026007373793923_n-advmo-3fd8b8608eaf.jpg",
    title: "Međunarodni sajam turizma i seoskog turizma",
    excerpt:
      "Turističke organizacije, seoska domaćinstva, banje, planinski centri i tradicionalna gastronomija u organizaciji GTO „Kragujevac“ i Šumadija sajma.",
    description_blocks: [
      "Međunarodni sajam turizma i seoskog turizma predstavlja ponudu domaćih i regionalnih turističkih organizacija, etno sela, seoskih domaćinstava, banjskih lečilišta i planinskih centara.",
      "Posetioci mogu da upoznaju nove destinacije, degustiraju šumadijske specijalitete na pratećem sajmu zimnice i iskoriste promotivne ponude za putovanja.",
    ],
    program: [],
  },
  {
    slug: "sajam-automobila-autoexpo-2027",
    category: "automobilizam",
    status: "najava",
    start_date: "2027-11-26",
    end_date: "2027-11-28",
    date_confirmed: true,
    location: "Šumadija sajam, Kragujevac",
    hall: "Hala A",
    organizer: "Šumadija sajam",
    featured: false,
    image_id: "https://s3.sumadijasajam.rs/wp-media/2026/11/28102445/LAKI2109-advmo-bc2285482da7.JPG",
    title: "Sajam automobila „AutoExpo”",
    excerpt:
      "Premijere putničkih, električnih i lakih komercijalnih vozila, sajamski uslovi finansiranja i dodela priznanja.",
    description_blocks: [
      "Sajam automobila AutoExpo okuplja ovlašćene distributere i auto-kuće sa najnovijim modelima putničkih, hibridnih i električnih vozila, kao i prateće opreme i osiguravajućih kuća.",
      "Za posetioce su pripremljene premijere modela, test vožnje i posebne sajamske pogodnosti kupovine.",
    ],
    program: [],
  },
  {
    slug: "deciji-sajam-zimska-carolija-2027",
    category: "kultura",
    status: "najava",
    start_date: "2027-12-24",
    end_date: "2027-12-26",
    date_confirmed: true,
    location: "Šumadija sajam, Kragujevac",
    hall: "Hala A",
    organizer: "Šumadija sajam",
    featured: false,
    image_id: "https://s3.sumadijasajam.rs/wp-media/2023/12/22215734/otv2.jpg",
    title: "Dečiji sajam — „Zimska čarolija”",
    excerpt:
      "Novogodišnji dečiji sajam zabave, sportskih poligona, kreativnih radionica, predstava i prazničnog bazara za najmlađe.",
    description_blocks: [
      "Dečiji sajam „Zimska čarolija“ tradicionalno zatvara sajamsku godinu u prazničnom duhu, donoseći bogat kulturno-zabavni program na bini, nastupe plesnih studija, horova i sportskih klubova.",
      "Mališane i roditelje očekuju kreativne radionice, druženje sa animatorima i izlagački štandovi sa igračkama, knjigama i dečijom opremom.",
    ],
    program: [],
  },
];

async function main() {
  console.log("Seeding 2027 calendar events...");

  // Un-feature old 2026 featured events only if we want 2027 to take priority automatically (loader already picks upcoming featured first)
  let created = 0;
  let updated = 0;

  for (const ev of EVENTS_2027) {
    const { data: existing } = await supabase
      .from("events")
      .select("id")
      .eq("slug", ev.slug)
      .maybeSingle();

    let eventId = existing?.id;

    if (!eventId) {
      const { data: inserted, error: insertErr } = await supabase
        .from("events")
        .insert({
          slug: ev.slug,
          category: ev.category,
          status: ev.status,
          start_date: ev.start_date,
          end_date: ev.end_date,
          date_confirmed: ev.date_confirmed,
          location: ev.location,
          hall: ev.hall,
          organizer: ev.organizer,
          featured: ev.featured,
          image_id: ev.image_id,
        })
        .select("id")
        .single();

      if (insertErr || !inserted) {
        console.error(`Failed inserting ${ev.slug}:`, insertErr?.message);
        continue;
      }
      eventId = inserted.id;
      created++;
    } else {
      await supabase
        .from("events")
        .update({
          category: ev.category,
          status: ev.status,
          start_date: ev.start_date,
          end_date: ev.end_date,
          date_confirmed: ev.date_confirmed,
          location: ev.location,
          hall: ev.hall,
          organizer: ev.organizer,
          featured: ev.featured,
          image_id: ev.image_id,
        })
        .eq("id", eventId);
      updated++;
    }

    const { data: existingTrans } = await supabase
      .from("event_translations")
      .select("id")
      .eq("event_id", eventId)
      .eq("language_code", "sr-Latn")
      .maybeSingle();

    const transPayload = {
      title: ev.title,
      excerpt: ev.excerpt,
      description_blocks: ev.description_blocks,
      program: ev.program,
      documents: [],
      status: "PUBLISHED",
      seo_metadata: {
        metaTitle: `${ev.title} 2027 — Šumadija sajam`,
        metaDescription: ev.excerpt,
      },
    };

    if (existingTrans) {
      await supabase.from("event_translations").update(transPayload).eq("id", existingTrans.id);
    } else {
      await supabase.from("event_translations").insert({
        event_id: eventId,
        language_code: "sr-Latn",
        ...transPayload,
      });
    }

    console.log(`✓ ${ev.start_date} .. ${ev.end_date} | ${ev.slug} (${ev.title})`);
  }

  console.log(`Done! Created: ${created}, Updated: ${updated}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
