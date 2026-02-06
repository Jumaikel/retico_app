***REMOVED*** Script de Verificación de Firebase
***REMOVED*** Verifica que google-services.json esté configurado correctamente

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "🔥 Verificación de Firebase Config" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

$rootPath = ".\google-services.json"
$androidPath = ".\android\app\google-services.json"
$packageName = "com.retico.retico_app"

$allGood = $true

***REMOVED*** Verificar archivo en raíz
Write-Host "📄 Verificando google-services.json en raíz..." -NoNewline
if (Test-Path $rootPath) {
    Write-Host " ✅ ENCONTRADO" -ForegroundColor Green
    
    ***REMOVED*** Verificar contenido
    $content = Get-Content $rootPath -Raw | ConvertFrom-Json
    $packageInFile = $content.client[0].client_info.android_client_info.package_name
    
    if ($packageInFile -eq $packageName) {
        Write-Host "   Package name: " -NoNewline
        Write-Host "$packageInFile ✅" -ForegroundColor Green
    } else {
        Write-Host "   Package name: " -NoNewline
        Write-Host "$packageInFile ❌" -ForegroundColor Red
        Write-Host "   Esperado: " -NoNewline
        Write-Host "$packageName" -ForegroundColor Yellow
        $allGood = $false
    }
} else {
    Write-Host " ❌ NO ENCONTRADO" -ForegroundColor Red
    $allGood = $false
}

***REMOVED*** Verificar archivo en android/app
Write-Host "`n📱 Verificando google-services.json en android/app..." -NoNewline
if (Test-Path $androidPath) {
    Write-Host " ✅ ENCONTRADO" -ForegroundColor Green
    
    ***REMOVED*** Verificar contenido
    $content = Get-Content $androidPath -Raw | ConvertFrom-Json
    $packageInFile = $content.client[0].client_info.android_client_info.package_name
    
    if ($packageInFile -eq $packageName) {
        Write-Host "   Package name: " -NoNewline
        Write-Host "$packageInFile ✅" -ForegroundColor Green
    } else {
        Write-Host "   Package name: " -NoNewline
        Write-Host "$packageInFile ❌" -ForegroundColor Red
        Write-Host "   Esperado: " -NoNewline
        Write-Host "$packageName" -ForegroundColor Yellow
        $allGood = $false
    }
} else {
    Write-Host " ❌ NO ENCONTRADO" -ForegroundColor Red
    $allGood = $false
}

***REMOVED*** Verificar app.json
Write-Host "`n⚙️  Verificando app.json..." -NoNewline
$appJson = Get-Content ".\app.json" -Raw | ConvertFrom-Json
if ($appJson.expo.android.googleServicesFile -eq "./google-services.json") {
    Write-Host " ✅ CONFIGURADO" -ForegroundColor Green
} else {
    Write-Host " ❌ NO CONFIGURADO" -ForegroundColor Red
    $allGood = $false
}

***REMOVED*** Resultado final
Write-Host "`n========================================" -ForegroundColor Cyan
if ($allGood) {
    Write-Host "✅ CONFIGURACIÓN CORRECTA" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "`nPuedes compilar la app con:" -ForegroundColor White
    Write-Host "  npx expo run:android" -ForegroundColor Yellow
} else {
    Write-Host "❌ CONFIGURACIÓN INCOMPLETA" -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "`nSigue estos pasos:" -ForegroundColor White
    Write-Host "  1. Ve a Firebase Console: https://console.firebase.google.com/" -ForegroundColor Yellow
    Write-Host "  2. Descarga google-services.json" -ForegroundColor Yellow
    Write-Host "  3. Copia el archivo a:" -ForegroundColor Yellow
    Write-Host "     - .\google-services.json" -ForegroundColor Cyan
    Write-Host "     - .\android\app\google-services.json" -ForegroundColor Cyan
    Write-Host "`n  Lee la guía completa:" -ForegroundColor White
    Write-Host "  .\docs\FIREBASE_SETUP_GUIDE.md" -ForegroundColor Magenta
}

Write-Host ""
