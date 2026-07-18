***REMOVED*** 🚀 Guía Completa de Configuración para Producción - ReTico App

> **Fecha de Actualización:** 7 de febrero de 2026  
> **Estado:** Listo para configurar y compilar

---

***REMOVED******REMOVED*** 📋 RESUMEN DE ESTADO ACTUAL

***REMOVED******REMOVED******REMOVED*** ✅ Ya Configurado
- ✅ EAS Project ID para notificaciones push
- ✅ **AdMob Android completo (App ID + Banner + Interstitial)**
- ✅ Google Services configurado
- ✅ Google Maps API Key
- ✅ Supabase URLs y Keys
- ✅ Keystore de producción generado
- ✅ Package names configurados
- ✅ Permisos Android agregados
- ✅ Estructura de archivos correcta

***REMOVED******REMOVED******REMOVED*** ⚠️ PENDIENTE POR COMPLETAR

1. **Contraseñas del Keystore** en build.gradle
2. **PayPal cambiar de Sandbox a Producción**
3. **Desplegar Edge Functions** de Supabase

---

***REMOVED******REMOVED*** 1️⃣ CONFIGURACIÓN DE ARCHIVOS

***REMOVED******REMOVED******REMOVED*** 📄 `.env` (Variables de Entorno)

**Ubicación:** `c:\Users\JUMAIKEL\Documents\Repositorios\retico_app\.env`

```env
***REMOVED*** ✅ Supabase - Configurar en EAS Secrets (expo.dev) o en .env local
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY

***REMOVED*** ✅ AdMob Android - Configurar en EAS Secrets
EXPO_PUBLIC_ADMOB_BANNER_ID=ca-app-pub-XXXXXXXXXX/XXXXXXXXXX
EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID=ca-app-pub-XXXXXXXXXX/XXXXXXXXXX
```

**✅ Todo configurado para Android. iOS no está implementado.**

---

***REMOVED******REMOVED******REMOVED*** 📄 `app.json`

**Ubicación:** `c:\Users\JUMAIKEL\Documents\Repositorios\retico_app\app.json`

**✅ Configurado para producción:**
- Nombre de la app: "ReTico"
- Version: 1.0.0
- versionCode: 1 (Android)
- buildNumber: 1 (iOS)
- Permisos necesarios agregados
- **AdMob Android App ID configurado**
- **Solo Android implementado** (no hay configuración iOS)

---

***REMOVED******REMOVED******REMOVED*** 📄 `android/app/build.gradle`

**Ubicación:** `c:\Users\JUMAIKEL\Documents\Repositorios\retico_app\android\app\build.gradle`

**✅ Ya actualizado con configuración de keystore**

**⚠️ PENDIENTE - Líneas 106-112:**
Completa las contraseñas:

```groovy
release {
    storeFile file('retico-release.keystore')
    storePassword 'TU_STORE_PASSWORD_AQUI'  // ⬅️ COMPLETAR
    keyAlias 'retico-key-alias'
    keyPassword 'TU_KEY_PASSWORD_AQUI'      // ⬅️ COMPLETAR
}
```

Usa las contraseñas que ingresaste al ejecutar:
```bash
keytool -genkeypair -v -storetype PKCS12 -keystore retico-release.keystore ...
```

---

***REMOVED******REMOVED******REMOVED*** 📄 `google-services.json`

**✅ Verificar que exista en 2 ubicaciones:**

1. **Raíz del proyecto:**
   ```
   c:\Users\JUMAIKEL\Documents\Repositorios\retico_app\google-services.json
   ```

2. **Carpeta android/app:**
   ```
   c:\Users\JUMAIKEL\Documents\Repositorios\retico_app\android\app\google-services.json
   ```

Si falta en alguna ubicación:
```powershell
Copy-Item ".\google-services.json" ".\android\app\google-services.json"
```

**⚠️ Verificar el package_name:**
Abre el archivo y verifica que diga:
```json
"package_name": "com.retico.retico_app"
```

---

***REMOVED******REMOVED*** 2️⃣ CONFIGURACIÓN DE SUPABASE

***REMOVED******REMOVED******REMOVED*** Edge Functions - Variables de Entorno

1. Ve a: [Supabase Dashboard](https://supabase.com/dashboard) → Tu proyecto
2. Navigate to: **Project Settings** → **Edge Functions**
3. Agrega estas variables:

```bash
***REMOVED*** ⚠️ PayPal - Cambiar a Producción
PAYPAL_CLIENT_ID=[TU_CLIENT_ID_DE_PRODUCCION]
PAYPAL_CLIENT_SECRET=[TU_CLIENT_SECRET_DE_PRODUCCION]
PAYPAL_MODE=live
PAYPAL_API_URL=https://api-m.paypal.com
```

***REMOVED******REMOVED******REMOVED*** Desplegar Edge Functions

```powershell
***REMOVED*** Instalar CLI si no lo tienes
npm install -g supabase

***REMOVED*** Login
supabase login

***REMOVED*** Vincular proyecto
supabase link --project-ref YOUR_PROJECT_REF

***REMOVED*** Desplegar funciones
supabase functions deploy paypal-create-subscription
supabase functions deploy paypal-sync-subscription
supabase functions deploy paypal-webhook
```

***REMOVED******REMOVED******REMOVED*** Configurar Webhook en PayPal

1. Ve a [PayPal Developer Dashboard](https://developer.paypal.com/dashboard/)
2. Selecciona tu app de **PRODUCCIÓN**
3. Agrega Webhook:
   - **URL:** `https://YOUR_PROJECT_REF.supabase.co/functions/v1/paypal-webhook`
   - **Eventos:**
     - ✅ BILLING.SUBSCRIPTION.ACTIVATED
     - ✅ BILLING.SUBSCRIPTION.CANCELLED
     - ✅ BILLING.SUBSCRIPTION.SUSPENDED
     - ✅ BILLING.SUBSCRIPTION.EXPIRED
     - ✅ PAYMENT.SALE.COMPLETED
     - ✅ PAYMENT.SALE.DENIED
     - ✅ PAYMENT.SALE.REFUNDED

---

***REMOVED******REMOVED*** 3️⃣ SEGURIDAD

***REMOVED******REMOVED******REMOVED*** Agregar al `.gitignore`

**✅ Verificar que esté en `.gitignore`:**

```gitignore
***REMOVED*** Keystores - NO SUBIR A GIT
*.keystore
!debug.keystore

***REMOVED*** Variables de entorno
.env
.env.local

***REMOVED*** Secrets
android/app/retico-release.keystore
```

***REMOVED******REMOVED******REMOVED*** Backup del Keystore

⚠️ **MUY IMPORTANTE:** Haz backup del keystore en un lugar seguro.

```powershell
***REMOVED*** Crear backup
Copy-Item "android\app\retico-release.keystore" "C:\ReTico_Backups\retico-release.keystore"
```

**Si pierdes el keystore, NO podrás actualizar la app en Google Play.**

---

***REMOVED******REMOVED*** 4️⃣ COMPILAR PARA PRODUCCIÓN

***REMOVED******REMOVED******REMOVED*** Opción A: Con EAS Build (Recomendado)

```powershell
***REMOVED*** Instalar EAS CLI
npm install -g eas-cli

***REMOVED*** Login
eas login

***REMOVED*** Build Android
eas build --platform android --profile production

***REMOVED*** Build iOS (si tienes cuenta de desarrollador)
eas build --platform ios --profile production
```

El APK/IPA se generará en la nube y podrás descargarlo.

---

***REMOVED******REMOVED******REMOVED*** Opción B: Build Local Android

```powershell
***REMOVED*** Limpiar builds anteriores
Remove-Item -Recurse -Force android\app\build
Remove-Item -Recurse -Force android\build

***REMOVED*** Compilar
cd android
.\gradlew assembleRelease

***REMOVED*** APK generado en:
***REMOVED*** android\app\build\outputs\apk\release\app-release.apk
```

---

***REMOVED******REMOVED*** 5️⃣ PROBAR EL APK

***REMOVED******REMOVED******REMOVED*** Instalar en dispositivo

```powershell
***REMOVED*** Ver dispositivos conectados
adb devices

***REMOVED*** Desinstalar versión anterior
adb uninstall com.retico.retico_app

***REMOVED*** Instalar APK de producción
adb install android\app\build\outputs\apk\release\app-release.apk
```

***REMOVED******REMOVED******REMOVED*** Checklist de Pruebas

- [ ] La app inicia correctamente
- [ ] Login funciona (local y Google)
- [ ] Notificaciones push se reciben
- [ ] Anuncios se muestran (si aplica según plan)
- [ ] PayPal funciona en modo producción
- [ ] Mapa de canchas carga correctamente
- [ ] Reservas se crean correctamente
- [ ] No hay crashes

---

***REMOVED******REMOVED*** 6️⃣ PUBLICAR EN GOOGLE PLAY

***REMOVED******REMOVED******REMOVED*** Requisitos Previos

1. Cuenta de desarrollador de Google Play ($25 USD una vez)
2. APK o AAB firmado
3. Íconos y capturas de pantalla
4. Descripción de la app
5. Política de privacidad

***REMOVED******REMOVED******REMOVED*** Subir a Google Play

1. Ve a [Google Play Console](https://play.google.com/console)
2. Crea nueva aplicación
3. Completa información de la tienda:
   - Nombre: **ReTico**
   - Descripción corta
   - Descripción completa
   - Capturas de pantalla (mínimo 2)
   - Ícono 512x512px
4. Sube el APK/AAB en **Producción** o **Prueba interna**
5. Completa cuestionario de contenido
6. Envía para revisión

---

***REMOVED******REMOVED*** 7️⃣ CHECKLIST FINAL PRE-PRODUCCIÓN

***REMOVED******REMOVED******REMOVED*** Archivos de Configuración
- [ ] ✅ `.env` con IDs de AdMob Android completos
- [ ] ✅ `app.json` configurado para Android
- [ ] ⚠️ `build.gradle` con contraseñas del keystore
- [ ] ✅ `google-services.json` en ambas ubicaciones
- [ ] ✅ Keystore de producción existe

***REMOVED******REMOVED******REMOVED*** Servicios Externos
- [ ] ⚠️ PayPal en modo `live` (no sandbox)
- [ ] ⚠️ Edge Functions desplegadas en Supabase
- [ ] ⚠️ Webhook de PayPal configurado
- [ ] ✅ Firebase configurado correctamente
- [ ] ✅ AdMob app registrada (Android)

***REMOVED******REMOVED******REMOVED*** Build y Deploy
- [ ] Versión incrementada en `app.json`
- [ ] versionCode incrementado
- [ ] Build de producción exitoso
- [ ] APK probado en dispositivo real
- [ ] Sin errores en logs de producción

***REMOVED******REMOVED******REMOVED*** Seguridad
- [ ] Keystore con backup seguro
- [ ] Contraseñas guardadas de forma segura
- [ ] `.gitignore` configurado
- [ ] No hay secrets en el código

---

***REMOVED******REMOVED*** 🆘 SOPORTE Y PROBLEMAS COMUNES

***REMOVED******REMOVED******REMOVED*** Error: "Firebase not initialized"
```powershell
Copy-Item ".\google-services.json" ".\android\app\google-services.json"
cd android
.\gradlew clean
cd ..
npx expo run:android
```

***REMOVED******REMOVED******REMOVED*** Error: "Keystore not found"
- Verifica que `retico-release.keystore` esté en `android/app/`
- Verifica las rutas en `build.gradle`

***REMOVED******REMOVED******REMOVED*** Anuncios no se muestran
- Verifica que uses IDs de producción (no test IDs)
- Los anuncios pueden tardar hasta 1 hora en aparecer después de subir a Play Store

***REMOVED******REMOVED******REMOVED*** PayPal no funciona
- Verifica que `PAYPAL_MODE=live` en Supabase
- Verifica que uses credenciales de producción (no sandbox)
- Verifica que el webhook esté configurado

---

***REMOVED******REMOVED*** 📞 DOCUMENTACIÓN ADICIONAL

- [Firebase Setup](docs/FIREBASE_SETUP_GUIDE.md)
- [PayPal Setup](docs/PAYPAL_SETUP_GUIDE.md)
- [AdMob Implementation](docs/ADS_IMPLEMENTATION_CHECKLIST.md)
- [Push Notifications](docs/PUSH_NOTIFICATIONS_IMPLEMENTATION.md)
- [Google Sign-In](docs/GOOGLE_SIGNIN_IMPLEMENTATION.md)

---

**¡Listo para producción!** 🚀
