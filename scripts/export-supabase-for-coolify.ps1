param(
    [Parameter(Mandatory = $true)]
    [string]$SourceDbUrl,
    [string]$OutDir = "backups"
)

# Uses Docker postgres:17-alpine so pg_dump does not need to be installed locally on Windows.
# Get SourceDbUrl from:
#   Supabase Dashboard -> Project Settings -> Database -> Connection string -> URI (Session pooler or Direct connection)

$ErrorActionPreference = "Stop"

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    throw "Docker nije instaliran ili nije u PATH-u."
}

New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
$absOut = (Resolve-Path $OutDir).Path
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"

Write-Host "==> 1/3 Export public schema..." -ForegroundColor Cyan
docker run --rm -v "${absOut}:/backup" postgres:17-alpine `
    pg_dump "$SourceDbUrl" `
    --schema=public `
    --schema-only `
    --no-owner `
    --no-privileges `
    -f "/backup/public_schema_$timestamp.sql"

Write-Host "==> 2/3 Export public data..." -ForegroundColor Cyan
docker run --rm -v "${absOut}:/backup" postgres:17-alpine `
    pg_dump "$SourceDbUrl" `
    --schema=public `
    --data-only `
    --no-owner `
    --no-privileges `
    --disable-triggers `
    -f "/backup/public_data_$timestamp.sql"

Write-Host "==> 3/3 Export auth.users and auth.identities..." -ForegroundColor Cyan
docker run --rm -v "${absOut}:/backup" postgres:17-alpine `
    pg_dump "$SourceDbUrl" `
    --table=auth.users `
    --table=auth.identities `
    --data-only `
    --no-owner `
    --no-privileges `
    --column-inserts `
    -f "/backup/auth_users_$timestamp.sql"

Write-Host ""
Write-Host "Export zavrsen! Fajlovi su u: $absOut" -ForegroundColor Green
Write-Host "  - public_schema_$timestamp.sql"
Write-Host "  - public_data_$timestamp.sql"
Write-Host "  - auth_users_$timestamp.sql"
Write-Host ""
Write-Host "Restore na Coolify self-hosted Supabase Postgres bazu (izvrsiti ovim redosledom):" -ForegroundColor Yellow
Write-Host "  1. psql `$TARGET_DB_URL -f public_schema_$timestamp.sql"
Write-Host "  2. psql `$TARGET_DB_URL -f auth_users_$timestamp.sql"
Write-Host "  3. psql `$TARGET_DB_URL -f public_data_$timestamp.sql"
Write-Host "  4. psql `$TARGET_DB_URL -c \"NOTIFY pgrst, 'reload schema';\""
Write-Host ""
Write-Host "NAPOMENA: Nikada ne commit-uj backups/ folder u Git (vec je dodat u .gitignore)." -ForegroundColor Red
