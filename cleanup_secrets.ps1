***REMOVED***!/usr/bin/env pwsh
***REMOVED*** ============================================================
***REMOVED*** cleanup_secrets.ps1
***REMOVED*** Script completo de limpieza de secretos para retico_app
***REMOVED*** ============================================================
***REMOVED*** PRERREQUISITOS:
***REMOVED***   pip install git-filter-repo      (o: winget install git-filter-repo)
***REMOVED***   git --version                     (Git 2.22+)
***REMOVED***
***REMOVED*** USO: Ejecutar desde la raíz del repositorio:
***REMOVED***   .\cleanup_secrets.ps1
***REMOVED***
***REMOVED*** ⚠️  ADVERTENCIA: Este script reescribe el historial Git.
***REMOVED***     Haz un BACKUP completo antes de ejecutar.
***REMOVED***     Todos los colaboradores deben re-clonar el repo después.
***REMOVED*** ============================================================

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$RepoPath = "c:\Users\JUMAIKEL\Documents\Proyectos\Mobile\retico_app"
$ReplacementsFile = Join-Path $RepoPath "replacements.txt"

***REMOVED*** Colores para output
function Write-Step($msg)   { Write-Host "`n✅ $msg" -ForegroundColor Green }
function Write-Warning2($msg) { Write-Host "`n⚠️  $msg" -ForegroundColor Yellow }
function Write-Error2($msg) { Write-Host "`n❌ $msg" -ForegroundColor Red }
function Write-Info($msg)   { Write-Host "   $msg" -ForegroundColor Cyan }

***REMOVED*** ============================================================
***REMOVED*** PASO 0 — VERIFICACIONES PREVIAS
***REMOVED*** ============================================================
Write-Host "`n============================================================" -ForegroundColor Magenta
Write-Host "   🔐 LIMPIEZA DE SECRETOS — retico_app" -ForegroundColor Magenta
Write-Host "============================================================`n" -ForegroundColor Magenta

Write-Warning2 "Este script reescribirá TODO el historial de Git."
Write-Warning2 "Se requiere hacer git push --force al finalizar."
$confirm = Read-Host "`n¿Confirmas que tienes un BACKUP del repositorio? (escribe 'SI' para continuar)"
if ($confirm -ne "SI") {
    Write-Error2 "Operación cancelada. Haz un backup primero."
    exit 1
}

***REMOVED*** Verificar git
try { git --version | Out-Null } catch { Write-Error2 "Git no está instalado."; exit 1 }

***REMOVED*** Verificar git-filter-repo
try { git filter-repo --version | Out-Null } catch {
    Write-Error2 "git-filter-repo no está instalado."
    Write-Info "Instala con: pip install git-filter-repo"
    Write-Info "O con: winget install git-filter-repo"
    exit 1
}

Write-Step "Verificaciones previas OK"

***REMOVED*** ============================================================
***REMOVED*** PASO 1 — HACER BACKUP LOCAL
***REMOVED*** ============================================================
Write-Host "`n[1/7] Creando backup local..." -ForegroundColor Blue

$BackupPath = "${RepoPath}_BACKUP_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
Copy-Item -Path $RepoPath -Destination $BackupPath -Recurse -Force
Write-Step "Backup creado en: $BackupPath"

Set-Location $RepoPath

***REMOVED*** ============================================================
***REMOVED*** PASO 2 — COMMIT CAMBIOS ACTUALES PRIMERO
***REMOVED*** ============================================================
Write-Host "`n[2/7] Commiteando cambios de seguridad actuales..." -ForegroundColor Blue

git add .
$statusOutput = git status --short
if ($statusOutput) {
    git commit -m "security: eliminar secretos hardcodeados del código fuente

- Eliminar Google Maps API Key de app.json y AndroidManifest.xml
- Eliminar Supabase URL y Anon Key de app.json y eas.json
- Eliminar AdMob IDs hardcodeados de adIds.ts y eas.json
- Crear app.config.js con lectura dinámica de variables de entorno
- Crear .env.example con plantilla de variables requeridas
- Actualizar .gitignore para proteger archivos con credenciales
- Reemplazar secretos en documentación con placeholders

BREAKING: Requiere configurar variables de entorno en EAS Secrets
Ver .env.example para la lista completa de variables requeridas"
    Write-Step "Cambios commiteados correctamente"
} else {
    Write-Info "No hay cambios pendientes, continuando..."
}

***REMOVED*** ============================================================
***REMOVED*** PASO 3 — EJECUTAR git filter-repo
***REMOVED*** ============================================================
Write-Host "`n[3/7] Reescribiendo historial con git filter-repo..." -ForegroundColor Blue
Write-Info "Archivo de reemplazos: $ReplacementsFile"
Write-Info "Procesando 172 commits..."

git filter-repo --replace-text $ReplacementsFile --force

Write-Step "Historial reescrito exitosamente"

# ============================================================
# PASO 4 — VERIFICACIÓN LOCAL
# ============================================================
Write-Host "`n[4/7] Verificando que no quedan secretos en el historial..." -ForegroundColor Blue

$secrets = @(
    "GOOGLE_MAPS_API_KEY_REMOVED",   # placeholder — clave ya reemplazada
    "FIREBASE_API_KEY_REMOVED",       # placeholder — clave ya reemplazada
    "SUPABASE_ANON_KEY_REMOVED",      # placeholder — clave ya reemplazada
    "YOUR_PROJECT_REF",               # placeholder — ref ya sustituido
    "YOUR_PROJECT_NUMBER"             # placeholder — número ya sustituido
)

$foundSecrets = $false

foreach ($secret in $secrets) {
    Write-Host "   Buscando: $($secret.Substring(0,[Math]::Min(20,$secret.Length)))..." -NoNewline
    
    ***REMOVED*** Buscar en el historial completo
    $result = git log -p --all | Select-String -Pattern $secret -Quiet 2>$null
    if ($result) {
        Write-Host " ❌ ENCONTRADO!" -ForegroundColor Red
        $foundSecrets = $true
    } else {
        Write-Host " ✅ No encontrado" -ForegroundColor Green
    }
    
    ***REMOVED*** Buscar en archivos actuales (working tree)
    $filesResult = git grep -l $secret 2>$null
    if ($filesResult) {
        Write-Host "     ⚠️  Encontrado en archivo actual: $filesResult" -ForegroundColor Yellow
    }
}

if ($foundSecrets) {
    Write-Warning2 "Se encontraron secretos residuales. Revisa manualmente con:"
    Write-Info "git log -p | Select-String 'PATRON'"
} else {
    Write-Step "Verificación local: ningún secreto encontrado en el historial"
}

***REMOVED*** ============================================================
***REMOVED*** PASO 5 — RECONECTAR REMOTO (filter-repo lo desconecta)
***REMOVED*** ============================================================
Write-Host "`n[5/7] Reconectando remoto origin..." -ForegroundColor Blue

git remote add origin https://github.com/Jumaikel/retico_app.git 2>$null
if ($LASTEXITCODE -ne 0) {
    git remote set-url origin https://github.com/Jumaikel/retico_app.git
}

Write-Step "Remoto reconectado: https://github.com/Jumaikel/retico_app.git"

***REMOVED*** ============================================================
***REMOVED*** PASO 6 — PUSH FORZADO
***REMOVED*** ============================================================
Write-Host "`n[6/7] Push forzado al repositorio remoto..." -ForegroundColor Blue
Write-Warning2 "Esto sobreescribirá el historial en GitHub."
$confirmPush = Read-Host "¿Confirmas el push forzado? (escribe 'SI' para continuar)"

if ($confirmPush -eq "SI") {
    git push --force --all origin
    git push --force --tags origin
    Write-Step "Push forzado completado"
} else {
    Write-Info "Push omitido. Ejecuta manualmente cuando estés listo:"
    Write-Info "  git push --force --all origin"
    Write-Info "  git push --force --tags origin"
}

***REMOVED*** ============================================================
***REMOVED*** PASO 7 — REMOCIÓN DE google-services.json del tracking
***REMOVED*** ============================================================
Write-Host "`n[7/7] Removiendo google-services.json del tracking de Git..." -ForegroundColor Blue

git rm --cached google-services.json 2>$null
git rm --cached android/app/google-services.json 2>$null
git commit -m "security: dejar de trackear google-services.json (movido a .gitignore)" 2>$null

Write-Step "google-services.json removido del tracking"

***REMOVED*** ============================================================
***REMOVED*** RESUMEN FINAL
***REMOVED*** ============================================================
Write-Host "`n============================================================" -ForegroundColor Magenta
Write-Host "   ✅ LIMPIEZA COMPLETADA" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Magenta

Write-Host @"

PRÓXIMOS PASOS OBLIGATORIOS:

1. 🔑 ROTAR CREDENCIALES (INMEDIATO):
   • Google Cloud Console → APIs & Services → Credentials
     - Revocar: GOOGLE_MAPS_API_KEY_REMOVED (Maps)
     - Revocar: FIREBASE_API_KEY_REMOVED (Firebase)
     - Crear nuevas claves con restricciones de app

   • Supabase Dashboard → Settings → API
     - Rotar la anon key: SUPABASE_ANON_KEY_REMOVED

2. ⚙️  CONFIGURAR EAS SECRETS (expo.dev):
   eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_URL --value "tu_url"
   eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "tu_key"
   eas secret:create --scope project --name EXPO_PUBLIC_GOOGLE_MAPS_API_KEY --value "tu_key"
   eas secret:create --scope project --name EXPO_PUBLIC_ADMOB_APP_ID --value "tu_id"
   eas secret:create --scope project --name EXPO_PUBLIC_ADMOB_BANNER_ID --value "tu_id"
   eas secret:create --scope project --name EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID --value "tu_id"

3. 📤 SUBIR google-services.json como secreto de archivo EAS:
   eas secret:create --scope project --name GOOGLE_SERVICES_JSON --type file --value ./google-services.json

4. 🔔 CERRAR ALERTAS EN GITHUB:
   https://github.com/Jumaikel/retico_app/security/secret-scanning
   → Marcar cada alerta como "Revoked"

5. 👥 NOTIFICAR COLABORADORES:
   Todos deben re-clonar el repositorio (el historial cambió)

"@ -ForegroundColor White
