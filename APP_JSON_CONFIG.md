***REMOVED*** Configuración de app.json para Producción

***REMOVED******REMOVED*** ✅ Cambios Realizados

***REMOVED******REMOVED******REMOVED*** 1. **Nombre de la App**
- Cambió de `retico_app` a `ReTico` (nombre que verán los usuarios)

***REMOVED******REMOVED******REMOVED*** 2. **Información Adicional**
- ✅ `description`: Descripción de la aplicación
- ✅ `owner`: Owner del proyecto en Expo

***REMOVED******REMOVED******REMOVED*** 3. **Android - Configuración de Producción**
- ✅ `versionCode: 1` - **IMPORTANTE**: Incrementa este número en cada build para Google Play
- ✅ `permissions`: Permisos necesarios agregados:
  - `ACCESS_COARSE_LOCATION` / `ACCESS_FINE_LOCATION` - Para ubicación de canchas
  - `CAMERA` - Para foto de perfil
  - `READ_EXTERNAL_STORAGE` / `WRITE_EXTERNAL_STORAGE` - Para seleccionar imágenes
  - `NOTIFICATIONS` - Para notificaciones push

***REMOVED******REMOVED******REMOVED*** 4. **iOS - Configuración de Producción**
- ✅ `buildNumber: "1"` - **IMPORTANTE**: Incrementa este número en cada build para App Store

---

***REMOVED******REMOVED*** ⚠️ PENDIENTE - DEBE CONFIGURARSE

***REMOVED******REMOVED******REMOVED*** ✅ COMPLETADO - AdMob Android

**Todo configurado para Android:**
- ✅ Android App ID: `ca-app-pub-XXXXXXXXXX~XXXXXXXXXX`
- ✅ Banner Ad Unit: `ca-app-pub-XXXXXXXXXX/XXXXXXXXXX_BANNER`
- ✅ Interstitial Ad Unit: `ca-app-pub-XXXXXXXXXX/XXXXXXXXXX_INTERSTITIAL`

**📱 La app funciona solo en Android.** iOS no está implementado.

---

***REMOVED******REMOVED*** 📝 Antes de Cada Build

***REMOVED******REMOVED******REMOVED*** Para Incrementar Versión:

**Nueva versión minor (1.0.0 → 1.1.0):**
```json
{
  "version": "1.1.0",
  "android": {
    "versionCode": 2  // Siempre +1
  },
  "ios": {
    "buildNumber": "2"  // Siempre +1
  }
}
```

**Nueva versión patch (1.0.0 → 1.0.1):**
```json
{
  "version": "1.0.1",
  "android": {
    "versionCode": 2  // Siempre +1
  },
  "ios": {
    "buildNumber": "2"  // Siempre +1
  }
}
```

**Nueva versión major (1.0.0 → 2.0.0):**
```json
{
  "version": "2.0.0",
  "android": {
    "versionCode": 2  // Siempre +1
  },
  "ios": {
    "buildNumber": "2"  // Siempre +1
  }
}
```

---

***REMOVED******REMOVED*** ✅ Ya Está Configurado (No Cambiar)

- ✅ `androidAppId`: Ya tiene tu ID real de AdMob Android
- ✅ `package`: `com.retico.retico_app` (debe coincidir con Firebase)
- ✅ `bundleIdentifier`: `com.retico.reticoapp` (iOS)
- ✅ `googleServicesFile`: Apunta a `./google-services.json`
- ✅ `projectId` de EAS: Configurado para notificaciones push
- ✅ Google Maps API Key: Ya configurado

---

***REMOVED******REMOVED*** 🚀 Comandos para Build

***REMOVED******REMOVED******REMOVED*** Build de Producción con EAS:
```bash
***REMOVED*** Android
eas build --platform android --profile production

***REMOVED*** iOS
eas build --platform ios --profile production

***REMOVED*** Ambos
eas build --platform all --profile production
```

***REMOVED******REMOVED******REMOVED*** Build Local (Android):
```bash
cd android
.\gradlew assembleRelease
```

---

***REMOVED******REMOVED*** 📋 Checklist Pre-Build

- [ ] ✅ `version` incrementada
- [ ] ✅ `versionCode` incrementado (Android)
- [ ] ✅ `buildNumber` incrementado (iOS)
- [ ] ✅ AdMob Android IDs configurados
- [ ] ✅ `google-services.json` actualizado y en su lugar
- [ ] ✅ Variables de entorno `.env` con datos de producción
- [ ] ⚠️ Keystore de producción configurado en `build.gradle`
- [ ] ⚠️ Edge Functions de Supabase desplegadas
- [ ] ⚠️ PayPal en modo `live` (no sandbox)
