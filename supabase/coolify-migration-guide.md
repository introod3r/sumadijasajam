# Kompletna self-hosted migracija na Coolify (Proxmox)

Ovaj vodič pokriva prebacivanje **kompletnog projekta** (web aplikacija + self-hosted Supabase baza/Auth + MinIO S3 konfiguracija) na Coolify server (`Proxmox VM`, LAN `192.168.88.170`).

> **Prvo uradi bezbednosni korak:**
> - Promeni lozinku za Coolify nalog ako je ranije deljena.
> - U lokalnom repou `.env` je ranije bio praćen u Git-u — pre slanja na GitHub/Gitea pokreni:
>   ```powershell
>   git rm --cached .env
>   git commit -m "chore: stop tracking .env"
>   ```
>   (Novi `.gitignore` već ignoriše `.env`, `.env.*` i `backups/`.)

---

## Korak 1: Resursi za Coolify VM na Proxmox-u
Za self-hosted Supabase + web aplikaciju (+ opciono MinIO):
- **CPU:** min. `4 vCPU`
- **RAM:** min. `6–8 GB` (Supabase sam traži ~2.5–4 GB)
- **Disk:** min. `40–60 GB` SSD (+ redovan Proxmox VM snapshot backup)

---

## Korak 2: Podigni self-hosted Supabase u Coolify-u
1. U Coolify-u idi na **Projects → Add Resource → Services → Supabase**.
2. Postavi **domen** za Supabase API (npr. `https://api.sumadijasajam.rs`).
3. Posle pokretanja (`Deploy`), zabeleži sledeće vrednosti iz Coolify **Environment Variables** taba Supabase servisa:
   - `SUPABASE_URL` (npr. `https://api.sumadijasajam.rs`)
   - `ANON_KEY` (`SERVICE_SUPABASEANON_KEY`)
   - `SERVICE_ROLE_KEY` (`SERVICE_SUPABASESERVICE_KEY`)
   - `POSTGRES_PASSWORD` (za `psql` restore konekciju)
4. Opciono (preporučeno za produkciju):
   - Podesi SMTP podatke (`SMTP_*`) za reset lozinke i potvrdu email-a.
   - Isključi javnu registraciju (`ENABLE_SIGNUP=false`) nakon što uvezeš nalog `igor@sumadijasajam.rs`.

---

## Korak 3: Export postojeće Supabase Cloud baze i uvoz u Coolify
Trenutna baza (`zpctwlqjbieaqbxxmqzz`) je mala (~1.280 redova u `public` šemi: 293 vesti, 23 događaja, 23 stranice, 272 `media_assets`, 15 dozvola, 1 korisnik `igor@sumadijasajam.rs`).

1. Na svom računaru preuzmi connection URI iz **Supabase Dashboard → Project Settings → Database → Connection string → URI** (Session pooler ako nemaš IPv6).
2. Pokreni export skriptu (koristi Docker `postgres:17-alpine`, ne treba lokalni `pg_dump`):
   ```powershell
   .\scripts\export-supabase-for-coolify.ps1 -SourceDbUrl "postgresql://postgres.xxxx:PASSWORD@aws-0-eu-west-1.pooler.supabase.com:5432/postgres"
   ```
3. Kopiraj 3 generisana `.sql` fajla iz `backups/` na Coolify VM (npr. preko `scp`) i uvezi ih ovim redosledom u novi Supabase Postgres kontejner (ili preko otvorenog Postgres porta):
   ```bash
   # Pronađi ime supabase-db kontejnera na Coolify VM:
   docker ps --format '{{.Names}}' | grep supabase-db

   # Primer restore-a direktno unutar kontejnera:
   DB_CT=$(docker ps --format '{{.Names}}' | grep supabase-db | head -n1)
   docker exec -i "$DB_CT" psql -U postgres -d postgres < public_schema_YYYYMMDD_HHMMSS.sql
   docker exec -i "$DB_CT" psql -U postgres -d postgres < auth_users_YYYYMMDD_HHMMSS.sql
   docker exec -i "$DB_CT" psql -U postgres -d postgres < public_data_YYYYMMDD_HHMMSS.sql
   docker exec -i "$DB_CT" psql -U postgres -d postgres -c "NOTIFY pgrst, 'reload schema';"
   ```
   *(Napomena: ako `auth_users_*.sql` javi duplikat kolone/reda kod nove instalacije, ili koristi `--on-conflict-do-nothing` ili importuj samo red za `igor@sumadijasajam.rs`.)*
4. Proveri u novom Supabase Studio-u da su svi redovi tu (`news = 293`, `events = 23`, `pages = 23`, `media_assets = 272`, `partners = 3`, `gallery_albums = 4`, `user_roles = 1`) i da je RLS uključen na svih **35** tabela u `public` šemi.
   - *(Ako na novoj bazi treba i bezbednosni grant za `has_permission`, proveri da `GRANT EXECUTE ON FUNCTION public.has_permission(character varying) TO authenticated;` postoji.)*

---

## Korak 4: Deploy web aplikacije (`Dockerfile`) u Coolify-u
1. Push-uj projekat (sa novim `Dockerfile`, `.dockerignore`, `.env.example`) na GitHub/Gitea repo.
2. U Coolify-u idi na **Add Resource → Application → Git Repository**.
3. **Build Pack:** izaberi **`Dockerfile`** (Coolify će automatski detektovati `./Dockerfile`).
4. **Port:** `3000` (već je podešeno `EXPOSE 3000`, `HOST=0.0.0.0`, `PORT=3000` i `HEALTHCHECK` u `Dockerfile`-u).
5. **Environment Variables** (pogledaj `.env.example`):
   - **Označiti kao Build Variable (+ Runtime):**
     - `VITE_SUPABASE_URL` = `https://api.sumadijasajam.rs`
     - `VITE_SUPABASE_PUBLISHABLE_KEY` = *(self-hosted `ANON_KEY`)*
     - `VITE_SUPABASE_ANON_KEY` = *(self-hosted `ANON_KEY`)*
     - `VITE_SUPABASE_PROJECT_ID` = `self-hosted`
     - `VITE_MINIO_PUBLIC_URL` = `https://s3.sumadijasajam.rs/wp-media`
   - **Samo Runtime:**
     - `SUPABASE_URL` = `https://api.sumadijasajam.rs`
     - `SUPABASE_PUBLISHABLE_KEY` = *(self-hosted `ANON_KEY`)*
     - `SUPABASE_ANON_KEY` = *(self-hosted `ANON_KEY`)*
     - `SUPABASE_SERVICE_ROLE_KEY` = *(self-hosted `SERVICE_ROLE_KEY`)*
     - `MINIO_ENDPOINT` = `https://s3.sumadijasajam.rs`
     - `MINIO_REGION` = `eu-central-1`
     - `MINIO_BUCKET` = `wp-media`
     - `MINIO_PUBLIC_URL` = `https://s3.sumadijasajam.rs/wp-media`
     - `MINIO_ACCESS_KEY` = *(tvoj pravi MinIO access key)*
     - `MINIO_SECRET_KEY` = *(tvoj pravi MinIO secret key)*
     - `HOST` = `0.0.0.0`
     - `PORT` = `3000`
6. Klikni **Deploy**.

> **Važno za `NITRO_PRESET`:** `Dockerfile` automatski postavlja `ENV NITRO_PRESET=node-server`, pa Nitro pravi samostalni Node server `.output/server/index.mjs` umesto Cloudflare Worker build-a.

---

## Korak 5: Javni pristup (HTTPS domen)
Pošto je `192.168.88.170` lokalna LAN adresa:
- **Preporučeno rešenje:** **Cloudflare Tunnel** (`cloudflared` kontejner u Coolify-u) — ne zahteva otvaranje portova 80/443 na ruteru i automatski daje HTTPS za:
  - `sumadijasajam.rs` → Coolify app (`http://localhost:3000` / interni proxy)
  - `api.sumadijasajam.rs` → Coolify Supabase Kong
  - *(opciono)* `s3.sumadijasajam.rs` → MinIO ako ga takođe prebaciš na Proxmox.
- **Alternativa:** port forwarding `80/443` na Proxmox/Coolify VM uz Traefik + Let's Encrypt.

---

## Korak 6: Automatizovan backup & čišćenje pred produkciju
- **Noćni `pg_dump` cron** na Coolify VM-u (čuvaj zadnjih 14–30 dana na drugom disku/NAS-u) + nedeljni Proxmox VM snapshot.
- **MinIO kredencijali:** kad podesiš prave `MINIO_ACCESS_KEY` / `MINIO_SECRET_KEY` u Coolify-u, ukloni `|| "minioadmin"` fallback vrednosti iz `src/lib/api/s3.ts`.
- **Očisti dev/demo rute pre javnog puštanja:** proveri da li su ti još potrebne `src/routes/setup-admin.tsx`, `src/routes/test-builder.tsx` i `src/routes/admin.pages.builder-demo.tsx` (ukloni ili zaštiti ih).
- **Test posle migracije:**
  1. Javne stranice `/`, `/dogadjaji`, `/vesti`, `/galerija`, `/partneri`
  2. Kontakt forma (`/kontakt`), zakup prostora (`/prostor/zakup`), newsletter
  3. `/admin` login sa `igor@sumadijasajam.rs` (proveri `POST .../auth/v1/token` → `200 OK` na novom `api.sumadijasajam.rs`!)
  4. Upload slike u `/admin/media` (MinIO + `media_assets` RLS)
  5. Dugme `Povuci vesti` u `/admin/news`
