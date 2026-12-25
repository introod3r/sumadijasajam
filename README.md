# Šumadija sajam — Digitalna platforma i CMS

Moderna veb platforma i kompletan headless/inline CMS za **Šumadija sajam (Kragujevac)** — sajamski i kongresni centar centralne Srbije. Projekat objedinjuje javni portal za posetioce, self-service zonu za izlagače i izolovani administratorski panel (`/admin`), potpuno prilagođen za **self-hosted deployment (Docker / Coolify / Proxmox)**.

> **GitHub About (kratki opis):**
> `Moderna digitalna platforma, portal za izlagače i CMS za Šumadija sajam Kragujevac — TanStack Start, React 19, TypeScript, Tailwind CSS 4, self-hosted Supabase (PostgreSQL + Auth + RLS) i MinIO S3.`

---

## Opis aplikacije

Platforma je podeljena u tri celine:

### 1. Javni portal
- **Naslovna strana (`/`)**: automatski sinhronizovan **Hero** prikaz prve sledeće manifestacije iz kalendara, **Predstojeće manifestacije**, godišnji kalendar, **Vesti**, partneri i newsletter prijava.
- **Događaji (`/dogadjaji`, `/dogadjaji/kalendar`, `/dogadjaji/arhiva`, `/dogadjaji/$slug`)**: filtriranje, mesečni/godišnji kalendar, arhiva realizovanih sajmova i detaljne landing stranice sa programom, dokumentima i halama.
- **Vesti i saopštenja (`/vesti`, `/vesti/$slug`)**: kategorije, pretraga, povezani događaji i blok-baziran prikaz članaka.
- **Izlagači (`/izlagaci`, `/izlagaci/prijava`, `/izlagaci/$slug`)**: online prijava za učešće sa tehničkim zahtevima i slanje promo/katalog materijala direktno na MinIO S3.
- **Posetioci (`/posetioci`, `/posetioci/lokacija`, `/posetioci/faq`, `/posetioci/akreditacija`)**: informacije za posetioce, B2B/press/VIP akreditacije sa QR kodom.
- **Prostor i institucija (`/prostor`, `/prostor/zakup`, `/usluge`, `/o-nama`, `/galerija`, `/partneri`, `/javna-dokumentacija`, `/kontakt`, `/pretraga`)**: hale i kapaciteti, interaktivni plan prostora, javne nabavke/dokumenta, galerije i forme za kontakt i zakup prostora povezane direktno sa bazom.

### 2. Self-service portal za izlagače (`/izlagaci/dashboard`, `/izlagaci/dashboard/$id`)
- Pregled svih poslatih podataka i fajlova (logotip, društvene mreže, sajamski katalog).
- Preview i direktno preuzimanje svakog otpremljenog materijala sa MinIO S3 servera.

### 3. CMS / Admin panel (`/admin`)
Izolovan od javnog zaglavlja i futera, organizovan u 6 logičnih grupa:
- **Pregled**: Nadzorna ploča (`/admin`) sa laganim SQL `HEAD` brojačima, statusom baze, hero auto-sync režima i sledećim sajmom.
- **Sadržaj sajta**: Hero kampanje (sa `auto_from_calendar` sinhronizacijom), Događaji i sajmovi (uključujući kloniranje za sledeću godinu), Vesti i saopštenja (paginacija, debounced pretraga, SR/EN prevod i dugme **Povuci vesti** sa `sumadijasajam.rs`), CMS Stranice (Block Builder), Javna dokumentacija.
- **Izlagači i posetioci**: Prijave izlagača, Promo i katalog materijali (MinIO S3), B2B i press akreditacije, **Upiti i newsletter inbox** (`/admin/inquiries` — kontakt poruke, zakup prostora, pretplatnici), Podešavanja prijave, katalog izlagača (`/admin/exhibitors/$id`).
- **Mediji i brend**: Medijska biblioteka (MinIO S3 browser sa upload/bulk delete i sinhronizacijom `media_assets`), Foto galerije (`gallery_albums` / `gallery_images`), Partneri i pokrovitelji.
- **Izgled i alati**: Prilagodi temu (`/admin/theme` — live preview customizer, boje, tipografija, header/footer, custom CSS).
- **Sistem**: Korisnici i uloge (RBAC), Dnevnik aktivnosti (`audit_logs`), Opšta podešavanja (`site_settings` + JSON backup izvoz).

Svi operativni moduli (prijave izlagača, promo materijali, akreditacije, upiti za kontakt/zakup, newsletter) podržavaju **CSV izvoz** sa UTF-8 BOM podrškom za srpsku latinicu.

---

## Tehnika izrade (Tech Stack)

| Sloj | Tehnologije |
| :--- | :--- |
| **Framework & SSR** | [TanStack Start](https://tanstack.com/start) (`1.168`), [TanStack Router](https://tanstack.com/router) (`1.170`), [Nitro](https://nitro.build) (`3.x`, `node-server` preset u Docker-u) |
| **Frontend & UI** | React `19`, TypeScript `5.8`, Vite `8`, Tailwind CSS `4`, shadcn/ui (Radix UI), Lucide ikone, `motion`, `cmdk` (Ctrl+K komandna paleta) |
| **State & Validacija** | TanStack Query `5`, React Hook Form, Zod `3`, TipTap (WYSIWYG editor) |
| **Backend & Baza** | **Self-hosted Supabase** — PostgreSQL `17`, GoTrue Auth, PostgREST, RLS politike i RBAC funkcija `has_permission()` |
| **Skladištenje fajlova** | **MinIO (S3-kompatibilan)** preko `@aws-sdk/client-s3` i `@aws-sdk/s3-request-presigner` (presigned PUT upload direktno iz pregledača) |
| **Deployment** | Multi-stage `Dockerfile` (`node:22-alpine`) + **Coolify** na Proxmox VM (Traefik proxy + healthcheck) |

---

## Baza podataka i bezbednost

- **35 tabela u `public` šemi**, sve sa uključenim **Row Level Security (RLS)** (`35/35`).
- **RBAC model**: `roles`, `permissions`, `role_permissions`, `user_roles` (uloga `superadmin` ima svih 15 dozvola uključujući `media:*` i `system:admin`).
- **Autentifikacija**: strogo preko Supabase Auth (`supabase.auth.signInWithPassword`), bez demo/fallback prijave. `/admin` zahteva validan Supabase JWT i proverava 20-minutni timeout neaktivnosti.
- **Hardening**: `SECURITY DEFINER` revizione funkcije su zaključane za `PUBLIC`/`anon`/`authenticated`, `search_path = public` je eksplicitno fiksiran, a javne forme imaju `INSERT`-only pristup bez mogućnosti čitanja tuđih prijava.
- **Migracije**: kompletna istorija nalazi se u `supabase/migrations/` (uključujući `20261224120000_cms_complete_tables.sql` i `20261224211500_production_auth_rls_hardening.sql`).

---

## Struktura projekta

```text
├── Dockerfile                       # Multi-stage Node 22 build (NITRO_PRESET=node-server)
├── .dockerignore
├── .env.example                     # Šablon za Supabase i MinIO environment varijable
├── scripts/
│   ├── sync-news.mjs                # Inkrementalni uvoz vesti sa sumadijasajam.rs WP API-ja
│   ├── seed-events-2027.mjs         # Seed kalendara manifestacija za 2027. godinu
│   └── export-supabase-for-coolify.ps1  # Docker pg_dump skripta za backup/migraciju baze
├── supabase/
│   ├── migrations/                  # Kompletne SQL migracije i RLS hardening
│   └── coolify-migration-guide.md   # Vodič za self-hosted Coolify deployment i backup
└── src/
    ├── routes/                      # Javne stranice, exhibitor dashboard i /admin/* CMS rute
    ├── components/
    │   ├── admin/                   # Block builder, SEO, RBAC, WYSIWYG, Media picker
    │   ├── events/                  # EventCard (@container), filteri, kalendar
    │   ├── exhibitor/               # Forma za slanje promo/katalog materijala
    │   ├── home/                    # Hero, UpcomingEvents, CalendarBand, Newsletter, Partners
    │   ├── layout/                  # Header, mega meni, AdminBar, Footer, mobilni meni
    │   ├── public/                  # BlocksRenderer za dinamički CMS sadržaj
    │   └── ui/                      # shadcn/ui komponente i CommandMenu (Ctrl+K)
    ├── lib/
    │   ├── api/                     # Supabase i S3/MinIO servisni sloj + syncNews server fn
    │   ├── auth/                    # Supabase Auth sesija i 20-min inactivity tajmer
    │   ├── hooks/                   # useUpcomingNavEvents (automatsko osvežavanje navigacije)
    │   ├── i18n/                    # Srpski (LAT/ĆIR) i engleski prevodi
    │   └── theme/                   # Live theme customizer i site_settings sinhronizacija
    └── integrations/supabase/       # Klijentski i serverski Supabase klijenti
```

---

## Lokalno pokretanje

```sh
git clone https://github.com/introod3r/sumadijasajam.git
cd sumadijasajam
cp .env.example .env   # popuni Supabase i MinIO kredencijale
npm ci
npm run dev            # http://localhost:8080
```

Produkcijski Node server build (isti kao u Docker-u / Coolify-u):

```sh
NITRO_PRESET=node-server npm run build
node .output/server/index.mjs
```

---

## Deployment (Coolify / Docker)

Detaljan postupak nalazi se u [supabase/coolify-migration-guide.md](supabase/coolify-migration-guide.md).

Ukratko:
1. Podigni **Supabase** servis u Coolify-u i uvezi šemu i podatke iz `supabase/migrations/` (ili backup dump-a).
2. Kreiraj **Application → Dockerfile** na portu **`3000`** povezanu na granu `main`.
3. Podesi varijable iz `.env.example`:
   - **Build + Runtime (`VITE_*`)**: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_ANON_KEY`, `VITE_SUPABASE_PROJECT_ID`, `VITE_MINIO_PUBLIC_URL`
   - **Runtime**: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `MINIO_ENDPOINT`, `MINIO_REGION`, `MINIO_BUCKET`, `MINIO_PUBLIC_URL`, `MINIO_ACCESS_KEY`, `MINIO_SECRET_KEY`, `HOST=0.0.0.0`, `PORT=3000`
4. Napomena: `VITE_SUPABASE_PUBLISHABLE_KEY` mora biti postavljen kao **Build Variable**, jer Vite ugrađuje `VITE_*` ključeve u client bundle tokom build-a.
5. Za produkcijski HTTPS pristup preporučen je **Cloudflare Tunnel** (ili Traefik + Let's Encrypt), uz redovan noćni `pg_dump` backup i Proxmox VM snapshot.

---

## Korisne skripte

- `npm run dev` — lokalni dev server (`0.0.0.0:8080`)
- `npm run build` — produkcijski build (sa `NITRO_PRESET=node-server` za Docker/Node)
- `npm run lint` / `npm run format` — ESLint i Prettier
- `node --env-file=.env scripts/sync-news.mjs` — CLI sinhronizacija vesti sa `sumadijasajam.rs` (dodaj `--dry-run` za probu)
- `scripts/export-supabase-for-coolify.ps1` — export baze pomoću Docker `postgres:17-alpine` kontejnera

---

## Važne bezbednosne napomene

- Nikada ne commit-uj `.env`, `backups/` ili SQL dump fajlove (ignorisani su u `.gitignore`).
- Za MinIO u produkciji koristi poseban **Access Key** ograničen samo na bucket `wp-media` (umesto root naloga) i podesi CORS za produkcijski domen.
- Pre javnog puštanja ukloni ili zaštiti pomoćne dev rute (`src/routes/setup-admin.tsx`, `src/routes/test-builder.tsx`, `src/routes/admin.pages.builder-demo.tsx`).
