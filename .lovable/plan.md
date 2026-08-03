# Šumadija Fair — Digital Experience Platform

Implementation plan derived from the Enterprise PRD. No code is written until this is approved.

## 1. Project understanding

Build the digital presence of Central Serbia's leading exhibition venue — not a municipal website refresh. The platform serves five audiences (visitors, exhibitors, media, partners, local government) and drives three conversions: explore events, become an exhibitor, contact the organization. Visual register: architectural, photography-driven, spacious, calm — navy / warm orange / restrained gold, no gradients, no SaaS look, no template sections.

Two deviations from the PRD's stack that I need to flag up front:

- **Framework:** this project runs on TanStack Start (React 19 + Vite + TypeScript), not Next.js. It is SSR-capable with file-based routing, per-route metadata, loaders and server functions — every SEO, performance and rendering requirement in the PRD is achievable. Next.js cannot be installed here.
- **Backend:** Lovable Cloud stays off, as instructed. Content is read from your existing Supabase project (`nqcfrdcqptcgecpbdnsh`) via the publishable key and read-only RLS policies. The WordPress/ACF model in the PRD becomes the Supabase schema below, with the same field shapes so a future WordPress or headless CMS swap is a data-layer change only.

Everything else (Tailwind, shadcn UI, Motion, accessibility-first, schema.org, Core Web Vitals) is followed as specified.

## 2. Information architecture

Primary nav: Events · Exhibitors · Visitors · Venue · News · About, plus a persistent "Postanite izlagač" CTA. Mobile: sticky header, hamburger, with Events / Become Exhibitor / Contact always reachable.

```text
/
├── /dogadjaji                      Events hub (upcoming, filters)
│   ├── /dogadjaji/kalendar         Annual calendar
│   ├── /dogadjaji/arhiva           Archive
│   └── /dogadjaji/:slug            Event landing page
├── /izlagaci                       Why exhibit
│   ├── /izlagaci/prijava           Registration (3-step)
│   ├── /izlagaci/tehnicki-uslovi   Technical requirements
│   ├── /izlagaci/cenovnik          Price lists
│   ├── /izlagaci/planovi-hala      Hall plans
│   └── /izlagaci/usluge            Exhibitor services
├── /posetioci                      Visitor information
│   ├── /posetioci/radno-vreme      Opening hours & tickets
│   ├── /posetioci/parking
│   ├── /posetioci/lokacija         Location & accessibility
│   └── /posetioci/faq
├── /prostor                        Venue overview
│   ├── /prostor/hale               Hall index
│   ├── /prostor/hale/:slug         Individual hall
│   ├── /prostor/konferencije       Conference facilities
│   ├── /prostor/otvoreni-prostor
│   └── /prostor/zakup              Venue rental enquiry
├── /vesti                          News archive + categories
│   └── /vesti/:slug                Article
├── /o-nama                         About
│   ├── /o-nama/istorijat
│   ├── /o-nama/rukovodstvo
│   ├── /o-nama/partneri
│   └── /kontakt
└── /pretraga                       Search
```

URL slugs are Serbian, matching the current WordPress patterns wherever they already exist. Any existing live URL that changes gets a permanent redirect (see section 6).

## 3. Component architecture

```text
src/
├── styles.css                design tokens (color, type scale, spacing, radius, shadow)
├── components/
│   ├── ui/                   shadcn primitives, restyled to tokens
│   ├── layout/               Header, MegaNav, MobileNav, Footer, Breadcrumbs, PageHeader, Section
│   ├── event/                EventCard, EventGrid, EventFilters, EventCalendar, EventHero,
│   │                         EventProgram, EventExhibitorList, EventDocuments, EventStickyCTA
│   ├── news/                 NewsCard, NewsGrid, CategoryTabs, ArticleBody, RelatedContent
│   ├── venue/                HallCard, CapacityTable, FloorPlanViewer, Gallery, Lightbox
│   ├── marketing/            Hero, StatsBand, FeaturedEvent, VenuePreview, PartnerWall,
│   │                         NewsletterBlock, CTABanner, FAQAccordion
│   └── forms/                Field, ExhibitorApplicationForm, ContactForm, RentalEnquiryForm
├── lib/
│   ├── supabase/             client + typed queries (single data-access layer)
│   ├── seo/                  head() builders + schema.org generators
│   └── format/               dates (sr-RS), date-range, capacity
└── routes/                   file-based routes mirroring the sitemap
```

Rules enforced during build: one Section wrapper controls all vertical rhythm; no page-specific styling; every card variant comes from one component with props; no hardcoded color classes — tokens only.

## 4. Content model (Supabase, mirroring the PRD's CMS entities)

- **events** — title, slug, excerpt, description, hero_image, start_date, end_date, location, category, status (upcoming/active/finished/archived), organizer, registration_url, is_featured, seo fields
- **event_program_items** — event_id, day, start_time, title, description, speaker
- **event_exhibitors** — event_id, company_name, logo, hall, stand
- **event_documents** / **documents** — title, category, file_url, event_id, updated_at
- **media_assets** — event_id or venue_space_id, image_url, alt_sr, caption, sort_order
- **news** — title, slug, content, category (announcements/events/media/press), image, published_at, related_event_id
- **venue_spaces** — name, slug, type (hall/conference/outdoor), capacity, area_m2, dimensions, equipment[], floor_plan_url
- **partners** — name, logo, website, category, sort_order
- **faqs** — audience (visitor/exhibitor), question, answer, sort_order
- **submissions** (exhibitor applications, contact, rental enquiries) — insert-only from the site
- **pages** / **site_settings** — editable static copy, hours, contact details, so no text is hardcoded

Read tables get public SELECT policies; submission tables get insert-only policies and no public read. Migrations and RLS are written against your Supabase project; I'll need confirmation on how you want them applied.

## 5. Development phases

1. **Foundation** — design tokens, typography scale, Header/MegaNav/Footer, Section/Breadcrumbs, SEO + schema helpers, Supabase client and typed query layer.
2. **Homepage** — hero, upcoming events, annual calendar, featured event, venue preview, statistics, news, partners, newsletter. This is the design reference all later pages inherit from.
3. **Events platform** — listing with filters, calendar, archive, full event landing page (summary, program, exhibitors, gallery, documents, FAQ, contact, sticky registration CTA).
4. **Exhibitor experience** — why exhibit, 3-step application form with validation and confirmation, technical requirements, price lists, hall plans, services.
5. **Visitors, Venue, News, About** — remaining sections plus search.
6. **Hardening** — schema.org across all templates, sitemap.xml, robots, redirect map, image/font optimization, keyboard and screen-reader pass, Lighthouse tuning to the PRD targets.

## 6. Risks and migration considerations

- **SEO continuity.** The biggest risk. Before launch we need the full list of indexed WordPress URLs (Search Console export or a crawl) to build a 1:1 redirect map. New slugs stay identical to current ones where the page already exists; only genuinely new pages get new URLs.
- **Content.** The PRD forbids lorem ipsum, fake stats, fake partners and fake awards. Real event data, hall capacities, opening hours, statistics, partner logos and photography must come from you or from the current site. Where content is missing I'll leave clearly-marked empty states rather than invent it — this is the main thing that can block phases 3–5.
- **Photography.** The design is photography-driven; low-quality or missing venue images will visibly cap the result.
- **Framework expectation.** Deliverable is TanStack Start, not Next.js — worth confirming this is acceptable before build.
- **Supabase access.** Using your external project means no Cloud-managed migrations; schema and RLS need to be applied on your side or via credentials you provide.
- **Language.** Plan assumes Serbian (Latin) as the primary language, with the structure kept i18n-ready for an English layer later. Confirm if English should ship in phase 1.
- **Future CMS.** All content flows through one data-access layer, so moving to headless WordPress or another CMS later means rewriting that layer only, not the components.

## Open questions before build

1. TanStack Start instead of Next.js — confirmed acceptable?
2. Serbian only at launch, or Serbian + English?
3. Who applies the Supabase schema/RLS — you, or do you provide access?
4. Can you supply the current URL list, real event/venue content and photography?
