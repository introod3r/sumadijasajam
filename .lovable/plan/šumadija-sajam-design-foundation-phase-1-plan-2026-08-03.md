# Šumadija Sajam — Design Foundation & Phase 1 Plan

Revised after your approval. Phase 1 is **design and UX validation only**: complete frontend experience on realistic mock data, no Supabase connection, no schema, no RLS, no storage. Serbian Latin is the primary language; the architecture is i18n-ready with English deferred.

## 1. Confirmed decisions

- **Framework:** TanStack Start (React 19, TypeScript, Vite, Tailwind v4, shadcn UI, Motion). SSR, file-based routing, per-route metadata.
- **Data:** local typed mock modules only. No Supabase client, no Lovable Cloud.
- **Palette:** Šumadija Green (brand continuity with the existing logo).
- **Typography:** Architectural Sans — Urbanist display / Epilogue body.
- **Homepage composition:** full-bleed stacked sections.
- **Mock content:** the real fair programme from the current site, moved to 2026 dates.

## 2. Visual design proposal

### Direction

Institutional calm and spatial clarity — a steel-and-glass hall at first light. Full-bleed architectural photography, hairline rules instead of shadows, generous vertical rhythm, small uppercase labels against large display headings. No gradients, no carousel hero, no card shadow stacks, nothing that reads as WordPress/Avada or as a SaaS landing page.

### Color tokens (`src/styles.css`, oklch)

| Token                                 | Value                       | Use                                                            |
| ------------------------------------- | --------------------------- | -------------------------------------------------------------- |
| `--primary`                           | deep forest green `#0C2A1E` | header, footer, institutional bands, hero scrim                |
| `--primary-soft`                      | `#14503A`                   | secondary surfaces on dark, hover states                       |
| `--accent`                            | warm orange `#E4761B`       | CTAs, event status, active nav indicator — **only**            |
| `--gold`                              | champagne `#C9A84C`         | one premium accent per screen (statistics, featured fair rule) |
| `--background` / `--surface`          | white / light gray          | content areas, cards                                           |
| `--foreground` / `--muted-foreground` | dark gray tiers             | body and secondary text                                        |

Rule enforced in review: never more than three dominant colors on a page; orange never used decoratively.

### Type scale

Urbanist for display/H1–H3, Epilogue for body and UI. Display 64/72 tight, H1 48, H2 36, H3 24, body-lg 18, body 16, caption 13 uppercase with wide tracking. Fluid clamp between mobile and desktop; line length capped at ~72ch.

### Spacing, radius, elevation

8px base scale (4 → 96). Section rhythm 96px desktop / 56px mobile. Radius: 2px on inputs, 4px on cards, 0 on full-bleed media — deliberately restrained. Elevation via 1px borders and background steps, with a single soft shadow token reserved for overlays and the mobile menu.

### Event card

The signature component. Photography on top, then a hairline rule, then a typographic date block (`04—07 / SEP`) beside the title, a small uppercase category tag, hall/location line, and a status pill (Uskoro / U toku / Završeno) in orange only when active. Hover: image scale 1.02, rule darkens, title underline. Three variants from one component — `default`, `featured` (horizontal, gold rule), `compact` (calendar and related lists).

### Navigation

Desktop: dark green bar, logo left, `Događaji · Izlagači · Posetioci · Prostor · Vesti · O nama` centre, persistent orange **Postanite izlagač** CTA right, plus a utility strip with phone, email and language slot. Events and Venue open a restrained mega-panel (columns of links plus the next fair as a compact card) — no image-heavy dropdowns.

Mobile: sticky condensed header with logo, search and hamburger; full-screen panel with large tap targets, the three priority actions (Događaji, Postanite izlagač, Kontakt) pinned at the top, and a sticky bottom CTA bar on event pages.

### Mobile experience

Mobile-first breakpoints: single column, hero cropped to portrait with the info ledge stacked below the image, calendar band becomes a horizontally scrollable rail, statistics become a 2×2 grid, partner wall becomes a two-column mono grid. Text containers use `min-w-0` and truncate; icons `shrink-0`.

## 3. Homepage section order (full-bleed)

1. Hero — next headline fair, full-bleed photography, dark green scrim, info ledge (dates · hall · category) and dual CTA.
2. Upcoming events — 4 event cards, quick category filter.
3. Fair calendar 2026 — horizontal wayfinding band across the year.
4. Featured fair — editorial split with gold rule.
5. Venue — architectural spread with capacities set as data (halls, m², conference seats).
6. Statistics band — dark green, gold numerals.
7. News — 3 cards.
8. Partners — quiet monochrome logo wall.
9. Newsletter — single-field, dark band.
10. Footer — contact, quick links by audience, map link, social.

## 4. Mock data (real programme, 2026)

Typed modules under `src/data/`, shaped exactly like the future CMS entities so swapping in a data layer later is a one-file change:

Sajam venčanja · Sajam sporta · Sajam nameštaja · Sajam hortikulture · Sajam knjiga · Međunarodni sajam lova, ribolova i lovnog turizma · Sajam inovacija · Šumadijski sajam poljoprivrede · SEE Invest Expo · Sajam komunalne opreme „Komdel" · Sajam obrazovanja i stipendija.

No invented statistics, awards, partner brands or testimonials. Where a real figure is unknown the UI shows a marked placeholder for you to fill.

## 5. Phase 1 build scope (after this approval)

1. **Foundation** — tokens, type scale, fonts via root-route `<link>`, Header/MegaNav/MobileNav/Footer, Section, Breadcrumbs, SEO helpers, mock data modules, i18n string layer (`sr` dictionary, one `t()` call site pattern).
2. **Homepage** — all ten sections; this is the visual reference for everything after.
3. **Events platform** — listing with filters, calendar, archive, full event page (program, exhibitors, gallery, documents, FAQ, registration CTA).
4. **Exhibitor experience** — why exhibit, 3-step application form (client-side validation, mock submit), technical requirements, price lists, hall plans, services.
5. **Visitors · Venue · News · About · Search.**
6. **Hardening** — schema.org per template, sitemap, redirect map, image/font optimisation, keyboard and screen-reader pass, Lighthouse tuning.

Phase 2 (after design sign-off): Supabase schema, RLS, storage, CMS data layer, form submissions, WordPress content migration.

## 6. Risks

- **Photography** is the single biggest quality lever; the design is photography-driven and current site imagery is low resolution. Phase 1 will use tasteful stand-ins that must be replaced before launch.
- **Brand color shift** — you chose green continuity over the PRD's navy. Noted as a deliberate deviation from the PRD; the token system makes a later switch to navy a one-block change.
- **SEO continuity** — a full export of indexed WordPress URLs is needed before launch to build the 1:1 redirect map. Not blocking for Phase 1.
- **Real content** — hall capacities, opening hours, ticket prices, partner list and statistics must come from you before Phase 2.
- **i18n** — strings go through a dictionary from day one, so adding English later is content work, not a refactor.

## 7. Technical notes

Routes mirror the approved Serbian sitemap (`/dogadjaji`, `/izlagaci`, `/posetioci`, `/prostor`, `/vesti`, `/o-nama`, `/kontakt`, `/pretraga`). One `Section` component owns vertical rhythm; no page-specific styling; all color via tokens, never hardcoded utilities. Every route defines its own `head()` with unique title, description and og tags; canonical on leaf routes only.
